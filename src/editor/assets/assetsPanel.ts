/**
 * @module assetsPanel
 * Full-page Asset Manager WebView panel.
 *
 * Displays a sortable, paginated table of Earth Engine assets with
 * breadcrumb navigation, folder drill-down, inline preview and
 * delete / move / copy actions. Folder content is streamed page by
 * page from the API (folders can hold thousands of images) and
 * paginated client-side. Unlike tasks, assets are not a live
 * resource: data is only fetched on navigation or explicit refresh.
 */

import * as path from 'path';
import * as vscode from 'vscode';
import {
  getAsset,
  getAssetIamPolicy,
  hasGcpUri,
  listAssets,
  EEAsset,
} from '../../sidebar/assets/eeApiClient.js';
import { AuthService } from '../../auth/index.js';
import { openAssetPreview } from '../preview/assetPreviewPanel.js';
import { listBuckets } from '../../shared/gcsClient.js';
import { NewAssetRequest, sweepStagedObjects, uploadNewAsset } from './assetUpload.js';
import { NewCollectionRequest, uploadImageCollection } from './collectionUpload.js';
import { readRasterBandCount, RASTER_EXTENSIONS } from './rasterToCog.js';
import { CollectionRaster, inspectCollectionSource } from './rasterToCog.js';
import { CONVERTIBLE_EXTENSIONS } from './vectorToShapefile.js';

import { designTokens, codiconsCss } from '../../shared/index.js';
import type { TablePreferences } from '../components/tableTypes.js';
import script from './AssetsPanel.svelte';

const CONTAINER_TYPES = new Set(['FOLDER', 'IMAGE_COLLECTION']);

/** Safety cap on the number of assets streamed for a single folder. */
const MAX_ASSETS = 10_000;

/** Number of assets fetched per API request while streaming. */
const API_PAGE_SIZE = 200;

/** Maximum number of concurrent asset metadata requests. */
const METADATA_BATCH_SIZE = 10;

const PREFS_KEY = 'earthengine.assets.prefs';
const LAST_BUCKET_KEY = 'earthengine.assets.staging.lastBucket';

interface AssetPrefs extends TablePreferences {}

/** Commands invoked by the row action buttons in the WebView. */
const ACTION_COMMANDS: Record<string, string> = {
  delete: 'earthengine.deleteAsset',
  move: 'earthengine.moveAsset',
  copy: 'earthengine.copyAsset',
  viewOnMap: 'earthengine.viewAssetOnMap',
  createFolder: 'earthengine.createFolder',
};

// ==================================================================
// PUBLIC API
// ==================================================================
/** Opens the Asset Manager WebView panel for the active profile's project. */
export async function openAssetsPanel(
  authService: AuthService,
  context: vscode.ExtensionContext,
  restoredPanel?: vscode.WebviewPanel,
  restoredState?: { parent?: string },
): Promise<void> {
  const token = await authService.getToken();
  if (!token) {
    restoredPanel?.dispose();
    vscode.window.showErrorMessage('Not authenticated.');
    return;
  }

  const profile = authService.currentProfile!;
  const panel =
    restoredPanel ??
    vscode.window.createWebviewPanel(
      'earthengine.assetsPanel',
      'Asset Manager',
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [],
      },
    );
  if (restoredPanel) {
    panel.webview.options = { enableScripts: true, localResourceRoots: [] };
  }
  panel.iconPath = new vscode.ThemeIcon('folder-library');

  let rootPath = `projects/${profile.project}`;
  const savedParent = typeof restoredState?.parent === 'string' ? restoredState.parent : undefined;
  const initialParent =
    savedParent === rootPath || savedParent?.startsWith(`${rootPath}/assets/`)
      ? savedParent
      : rootPath;
  let currentParentPath = initialParent;
  let allAssets: EEAsset[] = [];
  const emptyContainers = new Map<string, boolean>();
  const publicSharingByAsset = new Map<string, boolean>();
  let collectionImages: CollectionRaster[] = [];
  let collectionSource: 'zarr' | 'cogs' | 'vrt' | undefined;
  let collectionGeneration = 0;
  // Incremented on every navigation so a superseded stream stops sending
  let generation = 0;
  const savedPrefs = context.globalState.get<AssetPrefs>(PREFS_KEY) ?? {};

  function sendData(loading: boolean) {
    const items = allAssets.map((a) => ({
      name: a.name,
      shortName: a.name.split('/').pop() || a.name,
      type: a.type,
      description:
        a.properties === undefined ? undefined : String(a.properties['description'] ?? ''),
      publicShared: publicSharingByAsset.get(a.name),
      isGcpBacked: hasGcpUri(a),
      isContainer: CONTAINER_TYPES.has(a.type),
      isEmpty: emptyContainers.get(a.name),
      assetId: a.name,
    }));
    panel.webview.postMessage({
      type: 'data',
      assets: items,
      parent: currentParentPath,
      root: rootPath,
      loading,
    });
  }

  const metadataQueue: {
    asset: EEAsset;
    token: string;
    gen: number;
    parent: string;
    isLoading: () => boolean;
  }[] = [];
  let metadataWorkerRunning = false;

  async function processMetadataQueue(): Promise<void> {
    if (metadataWorkerRunning) {
      return;
    }
    metadataWorkerRunning = true;
    try {
      while (metadataQueue.length > 0) {
        const batch = metadataQueue.splice(0, METADATA_BATCH_SIZE);
        await Promise.all(
          batch.map(async ({ asset, token, gen, parent, isLoading }) => {
            if (gen !== generation || currentParentPath !== parent) {
              return;
            }
            try {
              const metadataRequest =
                asset.properties === undefined
                  ? getAsset(asset.name, token)
                      .then((metadata) => {
                        if (gen !== generation || currentParentPath !== parent) {
                          return;
                        }
                        asset.properties = metadata.properties ?? {};
                        if (metadata.gcp_uri !== undefined) {
                          asset.gcp_uri = metadata.gcp_uri;
                        }
                        sendData(isLoading());
                      })
                      .catch(() => undefined)
                  : Promise.resolve();
              const emptyContainerRequest =
                CONTAINER_TYPES.has(asset.type) && !emptyContainers.has(asset.name)
                  ? listAssets(asset.name, token, 1)
                      .then((children) => {
                        if (gen !== generation || currentParentPath !== parent) {
                          return;
                        }
                        emptyContainers.set(asset.name, !children.assets?.length);
                        sendData(isLoading());
                      })
                      .catch(() => undefined)
                  : Promise.resolve();
              const sharingRequest = getAssetIamPolicy(asset.name, token)
                .then((policy) => {
                  if (gen !== generation || currentParentPath !== parent) {
                    return;
                  }
                  publicSharingByAsset.set(
                    asset.name,
                    policy.bindings?.some(
                      (binding) =>
                        ['roles/viewer', 'roles/editor', 'roles/owner'].includes(binding.role) &&
                        !binding.condition &&
                        binding.members?.includes('allUsers'),
                    ) ?? false,
                  );
                  sendData(isLoading());
                })
                .catch(() => undefined);
              await Promise.all([metadataRequest, emptyContainerRequest, sharingRequest]);
            } catch {
              // Unavailable metadata, child listings, and sharing settings remain unknown.
            }
          }),
        );
      }
    } finally {
      metadataWorkerRunning = false;
      if (metadataQueue.length > 0) {
        void processMetadataQueue();
      }
    }
  }

  /** Streams all pages of a folder's children, sending data after each page. */
  async function loadAndStream(parent: string): Promise<void> {
    const gen = ++generation;
    currentParentPath = parent;
    allAssets = [];
    emptyContainers.clear();
    publicSharingByAsset.clear();
    let isLoading = true;
    let pageToken: string | undefined;
    do {
      const t = await authService.getToken();
      if (!t) {
        throw new Error('Not authenticated');
      }
      const response = await listAssets(parent, t, API_PAGE_SIZE, pageToken);
      if (gen !== generation) {
        return; // superseded by a newer navigation
      }
      const assets = response.assets || [];
      allAssets.push(...assets);
      pageToken = response.nextPageToken;
      isLoading = !!(pageToken && allAssets.length < MAX_ASSETS);
      sendData(isLoading);
      metadataQueue.push(
        ...assets.map((asset) => ({ asset, token: t, gen, parent, isLoading: () => isLoading })),
      );
      void processMetadataQueue();
    } while (pageToken && allAssets.length < MAX_ASSETS);
  }

  // ----------------------------------------------------------------
  // NEW ASSET UPLOAD
  // ----------------------------------------------------------------
  /** Sends the Cloud Storage buckets usable as a staging area. */
  async function sendBuckets(): Promise<void> {
    const t = await authService.getToken();
    if (!t) {
      throw new Error('Not authenticated');
    }
    const project = authService.currentProfile!.project;
    let names: string[] = [];
    try {
      names = await listBuckets(project, t);
    } catch {
      // Listing needs storage.buckets.list; the dialog falls back to free text.
    }
    const remembered = context.globalState.get<string>(LAST_BUCKET_KEY);
    const preferred =
      (remembered && names.includes(remembered) ? remembered : undefined) ??
      names.find((name) => name === project) ??
      names.find((name) => name.startsWith(project)) ??
      names[0] ??
      project;
    panel.webview.postMessage({ type: 'buckets', buckets: names, defaultBucket: preferred });
  }

  /** Opens the native file picker for the format matching the asset kind. */
  async function pickSourceFile(kind: 'image' | 'table'): Promise<void> {
    const uris = await vscode.window.showOpenDialog({
      canSelectFiles: true,
      canSelectFolders: false,
      canSelectMany: false,
      filters:
        kind === 'image'
          ? { 'Raster data': RASTER_EXTENSIONS, 'All files': ['*'] }
          : { 'Vector data': ['shp', ...CONVERTIBLE_EXTENSIONS] },
      title: kind === 'image' ? 'Select a raster file to ingest' : 'Select a vector file to ingest',
    });
    if (!uris?.length) {
      return;
    }
    const file = uris[0].fsPath;
    let bandCount = 1;
    if (kind === 'image') {
      try {
        bandCount = await readRasterBandCount(file);
      } catch (error) {
        vscode.window.showErrorMessage(`Cannot read raster: ${(error as Error).message}`);
        return;
      }
    }
    panel.webview.postMessage({
      type: 'filePicked',
      path: file,
      suggestedName: path.basename(file, path.extname(file)).replace(/[^\w.-]/g, '_'),
      bandCount,
    });
  }

  /** Inspects a local COG folder, Zarr store or VRT, keeping image paths on the host. */
  async function pickCollectionFiles(): Promise<void> {
    const generation = ++collectionGeneration;
    const uris = await vscode.window.showOpenDialog({
      canSelectFiles: true,
      canSelectFolders: true,
      canSelectMany: false,
      filters: { 'Raster collection': ['vrt', 'zarr'] },
      title: 'Select a COG folder, Zarr store or VRT file',
    });
    if (!uris?.length) {
      if (generation === collectionGeneration) {
        panel.webview.postMessage({ type: 'collectionPickCancelled' });
      }
      return;
    }
    const file = uris[0].fsPath;
    try {
      const stat = await vscode.workspace.fs.stat(uris[0]);
      const isDirectory = (stat.type & vscode.FileType.Directory) !== 0;
      const source = isDirectory
        ? file.toLowerCase().endsWith('.zarr')
          ? 'zarr'
          : 'cogs'
        : /\.vrt$/i.test(file)
          ? 'vrt'
          : /\.zarr$/i.test(file)
            ? 'zarr'
            : undefined;
      if (!source) {
        throw new Error('Select a COG folder, .zarr store or .vrt file.');
      }
      const info = await inspectCollectionSource(file, source);
      if (generation !== collectionGeneration) {
        return;
      }
      collectionImages = info.images;
      collectionSource = source;
      panel.webview.postMessage({
        type: 'collectionFiles',
        selection: {
          source,
          path: file,
          count: info.images.length,
          bandCount: info.bandCount,
          properties: info.properties,
        },
      });
    } catch (error) {
      if (generation === collectionGeneration) {
        panel.webview.postMessage({
          type: 'collectionError',
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }
  }

  /** Creates a collection and submits separate ingestion jobs for its images. */
  async function runCollection(request: NewCollectionRequest): Promise<void> {
    try {
      if (
        !request ||
        typeof request.assetId !== 'string' ||
        request.assetId.slice(0, request.assetId.lastIndexOf('/')) !==
          (currentParentPath === rootPath ? `${rootPath}/assets` : currentParentPath) ||
        typeof request.description !== 'string' ||
        typeof request.startTime !== 'string' ||
        typeof request.endTime !== 'string' ||
        !Array.isArray(request.properties) ||
        request.properties.some(
          (property) =>
            !property || typeof property.key !== 'string' || typeof property.value !== 'string',
        ) ||
        typeof request.bucket !== 'string' ||
        !Array.isArray(request.bandNames) ||
        request.bandNames.some((name) => typeof name !== 'string') ||
        typeof request.pyramidingPolicy !== 'string' ||
        (request.source === 'empty'
          ? collectionSource !== undefined
          : request.source !== collectionSource || collectionImages.length === 0)
      ) {
        throw new Error('Invalid collection request. Select sources again.');
      }
      if (currentParentPath !== rootPath) {
        const token = await authService.getToken();
        if (!token || (await getAsset(currentParentPath, token)).type !== 'FOLDER') {
          throw new Error('Image collections can only be created in a folder.');
        }
      }
      const selected: NewCollectionRequest = { ...request, images: [...collectionImages] };
      if (request.source !== 'empty') {
        await context.globalState.update(LAST_BUCKET_KEY, request.bucket);
      }
      const count = await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: `Creating image collection ${request.assetId.split('/').pop()}`,
        },
        (progress) =>
          uploadImageCollection(
            selected,
            authService,
            context,
            (message) => {
              progress.report({ message });
              if (!disposed) {
                panel.webview.postMessage({ type: 'uploadProgress', message });
              }
            },
            async (name) => {
              try {
                await vscode.commands.executeCommand('earthengine.trackSubmittedImport', {
                  name,
                  kind: 'image',
                });
              } catch {
                vscode.window.showWarningMessage(
                  `Ingestion ${name} was submitted but could not be added to the Tasks list.`,
                );
              }
            },
          ),
      );
      if (!disposed) {
        panel.webview.postMessage({ type: 'uploadDone' });
      }
      vscode.window.showInformationMessage(
        count
          ? `Collection created; ${count} image ingestion(s) submitted.`
          : 'Empty image collection created.',
      );
      void sweepStagedObjects(authService, context).catch(() => undefined);
      if (!disposed) {
        await loadAndStream(currentParentPath);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (!disposed) {
        panel.webview.postMessage({ type: 'collectionError', message });
        if (message.startsWith('Collection created;')) {
          await loadAndStream(currentParentPath);
        }
      }
    }
  }

  /** Stages the files, submits ingestion and reports progress to both UIs. */
  async function runUpload(request: NewAssetRequest): Promise<void> {
    try {
      await context.globalState.update(LAST_BUCKET_KEY, request.bucket);
      const operation = await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: `Ingesting ${request.assetId.split('/').pop()}`,
        },
        (progress) =>
          uploadNewAsset(request, authService, context, (message) => {
            progress.report({ message });
            if (!disposed) {
              panel.webview.postMessage({ type: 'uploadProgress', message });
            }
          }),
      );
      if (!disposed) {
        panel.webview.postMessage({ type: 'uploadDone' });
      }
      try {
        await vscode.commands.executeCommand('earthengine.trackSubmittedImport', {
          name: operation,
          kind: request.kind,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        vscode.window.showWarningMessage(
          `Import submitted, but it could not be added to the Tasks list: ${message}`,
        );
      }
      vscode.window.showInformationMessage(
        `Ingestion submitted as ${operation.split('/').pop()}. Follow it in the Tasks panel.`,
      );
      // Reclaims the staging area for any earlier upload that has since finished.
      void sweepStagedObjects(authService, context).catch(() => undefined);
      if (!disposed) {
        await loadAndStream(currentParentPath);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (!disposed) {
        panel.webview.postMessage({ type: 'uploadError', message });
      }
    }
  }

  panel.webview.onDidReceiveMessage(async (msg) => {
    try {
      if (msg.type === 'navigate') {
        await loadAndStream(msg.path);
      } else if (msg.type === 'refresh') {
        await loadAndStream(currentParentPath);
      } else if (msg.type === 'preview') {
        const t = await authService.getToken();
        if (t) {
          await openAssetPreview(msg.name, t);
        }
      } else if (msg.type === 'action') {
        const command = ACTION_COMMANDS[msg.action];
        if (command) {
          if (
            msg.action === 'viewOnMap' &&
            !allAssets.some(
              (asset) =>
                asset.name === msg.name &&
                ['IMAGE', 'IMAGE_COLLECTION', 'TABLE'].includes(asset.type),
            )
          ) {
            return;
          }
          // Fire and forget so the operation survives panel disposal
          void (async () => {
            try {
              const done = await vscode.commands.executeCommand<boolean>(command, msg.name);
              if (done && msg.action !== 'viewOnMap' && !disposed) {
                await loadAndStream(currentParentPath);
              }
            } catch (err) {
              if (!disposed) {
                const m = err instanceof Error ? err.message : String(err);
                panel.webview.postMessage({ type: 'error', message: m });
              }
            } finally {
              if (!disposed) {
                panel.webview.postMessage({ type: 'actionDone', name: msg.name });
              }
            }
          })();
        }
      } else if (msg.type === 'bulkAction') {
        const available = new Set(allAssets.map((asset) => asset.name));
        const names = Array.isArray(msg.names)
          ? [
              ...new Set<string>(
                msg.names.filter(
                  (name: unknown): name is string =>
                    typeof name === 'string' && available.has(name),
                ),
              ),
            ]
          : [];
        if (names.length && ['delete', 'move', 'copy'].includes(msg.action)) {
          const parent = currentParentPath;
          void (async () => {
            let changed = false;
            try {
              changed =
                (await vscode.commands.executeCommand<boolean>(
                  'earthengine.bulkAssetAction',
                  msg.action,
                  names,
                )) === true;
              if (changed && !disposed && parent === currentParentPath) {
                await loadAndStream(parent);
              }
            } catch (err) {
              if (!disposed) {
                const message = err instanceof Error ? err.message : String(err);
                panel.webview.postMessage({ type: 'error', message });
              }
            } finally {
              if (!disposed) {
                panel.webview.postMessage({ type: 'bulkDone', changed });
              }
            }
          })();
        } else {
          panel.webview.postMessage({ type: 'bulkDone', changed: false });
        }
      } else if (msg.type === 'savePrefs') {
        await context.globalState.update(PREFS_KEY, msg.preferences as AssetPrefs);
      } else if (msg.type === 'listBuckets') {
        await sendBuckets();
      } else if (msg.type === 'pickFile') {
        await pickSourceFile(msg.kind);
      } else if (msg.type === 'uploadAsset') {
        await runUpload(msg.request as NewAssetRequest);
      } else if (msg.type === 'pickCollectionFiles') {
        await pickCollectionFiles();
      } else if (msg.type === 'clearCollectionFiles') {
        collectionGeneration++;
        collectionImages = [];
        collectionSource = undefined;
      } else if (msg.type === 'createCollection') {
        await runCollection(msg.request as NewCollectionRequest);
      }
    } catch (err) {
      const m = err instanceof Error ? err.message : String(err);
      panel.webview.postMessage({ type: 'error', message: m });
    }
  });

  // Reload when the active profile changes
  const authListener = authService.onDidChangeAuth((newProfile) => {
    if (!newProfile) {
      panel.dispose();
      return;
    }
    rootPath = `projects/${newProfile.project}`;
    panel.webview.postMessage({ type: 'loading' });
    loadAndStream(rootPath).catch((err) => {
      const m = err instanceof Error ? err.message : String(err);
      panel.webview.postMessage({ type: 'error', message: m });
    });
  });

  let disposed = false;
  panel.onDidDispose(() => {
    disposed = true;
    generation++;
    authListener.dispose();
  });

  // Initial load
  panel.webview.html = getHtml(savedPrefs, panel.webview, initialParent);
  void sweepStagedObjects(authService, context).catch(() => undefined);
  try {
    await loadAndStream(initialParent);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    vscode.window.showErrorMessage(`Failed to load assets: ${msg}`);
  }
}

function getHtml(savedPrefs: AssetPrefs, webview: vscode.Webview, parent: string): string {
  const nonce = getNonce();
  const initData = JSON.stringify({ ...savedPrefs, restoreState: { parent } }).replace(
    /</g,
    '\\u003c',
  );
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>${codiconsCss}</style>
    <style>${designTokens}</style>
  </head>
  <body>
    <div id="app"></div>
    <script id="init-data" type="application/json" nonce="${nonce}">${initData}</script>
    <script nonce="${nonce}">${script}</script>
  </body>
</html>`;
}

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let i = 0; i < 32; i++) {
    nonce += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return nonce;
}
