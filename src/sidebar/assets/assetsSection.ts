/**
 * @module assetsSection
 * Assets sidebar section for the Earth Engine extension.
 *
 * Registers the assets tree view and commands for refreshing,
 * opening asset previews, and launching the full asset manager panel.
 */

import * as vscode from 'vscode';
import { SidebarSection } from '../../shared/baseComponents.js';
import { AuthService } from '../../auth/index.js';
import { AssetsTreeDataProvider } from './assetsTreeDataProvider.js';
import { AssetTreeItem } from './assetTreeItem.js';
import {
  bulkAssetDestinations,
  copyAsset,
  createFolder,
  deleteAsset,
  ensureFolder,
  moveAsset,
} from './eeApiClient.js';
import {
  openAssetPreview,
  registerPreviewSerializers,
} from '../../editor/preview/assetPreviewPanel.js';
import { openAssetsPanel } from '../../editor/assets/assetsPanel.js';
import {
  purgeStagingPrefix,
  stagingPrefix,
  sweepStagedObjects,
} from '../../editor/assets/assetUpload.js';
import { listBuckets } from '../../shared/gcsClient.js';

// ==================================================================
// ASSETSSECTION
// ==================================================================
/** Sidebar section that displays the user's Earth Engine asset tree. */
export class AssetsSection extends SidebarSection {
  private provider: AssetsTreeDataProvider;

  constructor(private readonly authService: AuthService) {
    super();
    this.provider = new AssetsTreeDataProvider(authService);
  }

  register(context: vscode.ExtensionContext): void {
    this.disposables.push(
      vscode.window.registerWebviewPanelSerializer('earthengine.assetsPanel', {
        deserializeWebviewPanel: async (panel, state: unknown) => {
          try {
            await openAssetsPanel(this.authService, context, panel, state as { parent?: string });
          } catch (error) {
            panel.dispose();
            vscode.window.showErrorMessage(
              `Failed to restore Asset Manager: ${error instanceof Error ? error.message : String(error)}`,
            );
          }
        },
      }),
      ...registerPreviewSerializers(this.authService),
    );
    const treeView = this.createTreeView('earthengine.assets', this.provider, {
      showCollapseAll: true,
    });

    treeView.onDidExpandElement((e) => this.provider.setExpanded(e.element, true));
    treeView.onDidCollapseElement((e) => this.provider.setExpanded(e.element, false));
    this.registerCommand('earthengine.refreshAssets', () => this.provider.refresh());

    this.registerCommand('earthengine.searchAssets', async () => {
      const item = await this.provider.searchAssets();
      if (item) {
        treeView.reveal(item, { select: true, focus: true, expand: true });
        if (!item.isContainer) {
          vscode.commands.executeCommand('earthengine.openAssetPreview', item);
        }
      }
    });

    this.registerCommand('earthengine.refreshAssetFolder', (item: AssetTreeItem) => {
      this.provider.refreshFolder(item.asset.name);
    });

    this.registerCommand('earthengine.openAssetPreview', async (arg: AssetTreeItem | string) => {
      const token = await this.authService.getToken();
      if (!token) {
        vscode.window.showErrorMessage('Not authenticated.');
        return;
      }
      const name = typeof arg === 'string' ? arg : arg.asset.name;
      try {
        await openAssetPreview(name, token);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        vscode.window.showErrorMessage(`Failed to load asset: ${msg}`);
      }
    });

    this.registerCommand('earthengine.openAssetsPanel', () => {
      openAssetsPanel(this.authService, context);
    });

    this.registerCommand('earthengine.copyAssetId', (item: AssetTreeItem) => {
      vscode.env.clipboard.writeText(item.asset.name);
      vscode.window.showInformationMessage(`Copied: ${item.asset.name}`);
    });

    this.registerCommand('earthengine.createFolder', async (item?: AssetTreeItem | string) => {
      const token = await this.authService.getToken();
      if (!token) {
        vscode.window.showErrorMessage('Not authenticated.');
        return false;
      }

      const profile = this.authService.currentProfile!;
      const projectRoot = `projects/${profile.project}`;

      // The locked prefix the user cannot delete.
      let basePath: string;
      if (typeof item === 'string') {
        basePath = item + '/';
      } else if (item && item.isContainer && item.asset.type === 'FOLDER') {
        basePath = item.asset.name + '/';
      } else {
        basePath = `${projectRoot}/assets/`;
      }

      // Cache of folder children (full paths) keyed by full parent path.
      const folderCache = new Map<string, string[]>();
      const loadChildren = async (dir: string): Promise<string[]> => {
        if (folderCache.has(dir)) {
          return folderCache.get(dir)!;
        }
        try {
          const { listAllAssets } = await import('./eeApiClient.js');
          const listParent = dir === `${projectRoot}/assets` ? projectRoot : dir;
          const children = await listAllAssets(listParent, token);
          // Store FULL paths so labels match the QuickPick value for fuzzy filtering.
          const paths = children.filter((a) => a.type === 'FOLDER').map((a) => a.name);
          folderCache.set(dir, paths);
          return paths;
        } catch {
          folderCache.set(dir, []);
          return [];
        }
      };

      const quickPick = vscode.window.createQuickPick();
      quickPick.title = 'Create Folder';
      quickPick.placeholder = 'Navigate with Enter, then type a new name';
      quickPick.value = basePath;

      /** Updates items with full-path labels so VS Code fuzzy matching works. */
      const refreshItems = (dir: string) => {
        const paths = folderCache.get(dir) || [];
        quickPick.items = paths.map((p) => ({
          label: p,
          description: p.split('/').pop() || p,
        }));
      };

      // Pre-load the initial directory.
      const initDir = basePath.replace(/\/$/, '');
      quickPick.busy = true;
      await loadChildren(initDir);
      quickPick.busy = false;
      refreshItems(initDir);
      quickPick.show();

      // Flag to prevent accept immediately after a navigation click.
      let justNavigated = false;

      // Enforce the locked prefix and lazy-load children.
      quickPick.onDidChangeValue((value) => {
        // Any user-initiated value change clears the navigation flag.
        justNavigated = false;

        if (!value.startsWith(basePath)) {
          quickPick.value = basePath;
          return;
        }

        // Determine which directory to show children for.
        const lastSlash = value.lastIndexOf('/');
        const dir = lastSlash >= 0 ? value.slice(0, lastSlash) : initDir;

        if (folderCache.has(dir)) {
          refreshItems(dir);
        } else if (dir.startsWith(`${projectRoot}/assets`)) {
          quickPick.busy = true;
          loadChildren(dir).then(() => {
            quickPick.busy = false;
            const currentSlash = quickPick.value.lastIndexOf('/');
            const currentDir = currentSlash >= 0 ? quickPick.value.slice(0, currentSlash) : initDir;
            if (currentDir === dir) {
              refreshItems(dir);
            }
          });
        }
      });

      const result = await new Promise<string | undefined>((resolve) => {
        let resolved = false;

        // Clicking an item auto-completes the path (navigation).
        quickPick.onDidChangeSelection((selection) => {
          if (selection.length === 0) {
            return;
          }
          const selected = selection[0];
          const newValue = selected.label + '/';
          quickPick.value = newValue;
          // Prevent the accept that fires right after a click.
          justNavigated = true;

          const newDir = selected.label;
          if (!folderCache.has(newDir)) {
            quickPick.busy = true;
            loadChildren(newDir).then(() => {
              quickPick.busy = false;
              refreshItems(newDir);
            });
          } else {
            refreshItems(newDir);
          }
        });

        // Enter validates — creates the folder at the typed path.
        quickPick.onDidAccept(() => {
          if (justNavigated) {
            return;
          }
          const value = quickPick.value.replace(/\/+$/, '');
          if (value && value !== initDir) {
            resolved = true;
            quickPick.hide();
            resolve(value);
          }
        });

        quickPick.onDidHide(() => {
          quickPick.dispose();
          if (!resolved) {
            resolve(undefined);
          }
        });
      });

      if (!result) {
        return false;
      }

      // Extract relative path after projects/{project}/assets/.
      const assetsPrefix = `${projectRoot}/assets/`;
      if (!result.startsWith(assetsPrefix)) {
        vscode.window.showErrorMessage(`Folder path must start with "${assetsPrefix}".`);
        return false;
      }
      const relativePath = result.slice(assetsPrefix.length);

      if (!relativePath) {
        return false;
      }

      // Validate all segments.
      const segments = relativePath.split('/').filter(Boolean);
      for (const seg of segments) {
        if (/[^a-zA-Z0-9_-]/.test(seg) || !seg) {
          vscode.window.showErrorMessage(
            `Invalid segment "${seg}" — only letters, numbers, hyphens and underscores allowed.`,
          );
          return false;
        }
      }

      // Create all intermediate folders (mkdir -p behavior).
      // Skip segments that already exist as assets.
      try {
        const { getAsset } = await import('./eeApiClient.js');
        let currentPath = '';
        for (const segment of segments) {
          currentPath = currentPath ? `${currentPath}/${segment}` : segment;
          const fullName = `${projectRoot}/assets/${currentPath}`;
          // Check if this segment already exists.
          let exists = false;
          try {
            await getAsset(fullName, token);
            exists = true;
          } catch (e) {
            const msg = e instanceof Error ? e.message : '';
            if (!/HTTP 404\b|NOT_FOUND/.test(msg)) {
              throw e;
            }
          }
          if (!exists) {
            await createFolder(projectRoot, currentPath, token);
          }
        }
        vscode.window.showInformationMessage(`Folder "${segments.join('/')}" created.`);
        if (typeof item === 'string') {
          // Called from the panel — refresh handled by caller
        } else if (item) {
          this.provider.refreshFolder(item.asset.name);
        } else {
          this.provider.refresh();
        }
        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        vscode.window.showErrorMessage(`Failed to create folder: ${msg}`);
        return false;
      }
    });

    this.registerCommand('earthengine.cleanStagingArea', async () => {
      const token = await this.authService.getToken();
      if (!token) {
        vscode.window.showErrorMessage('Not authenticated.');
        return;
      }
      const project = this.authService.currentProfile!.project;
      const prefix = stagingPrefix();

      const swept = await sweepStagedObjects(this.authService, context);
      let buckets: string[] = [];
      try {
        buckets = await listBuckets(project, token);
      } catch {
        // Fall through to the manual prompt below.
      }
      const bucket =
        buckets.length > 0
          ? await vscode.window.showQuickPick(buckets, {
              title: `Purge gs://<bucket>/${prefix}`,
              placeHolder:
                swept > 0
                  ? `${swept} finished object(s) already removed — pick a bucket to purge the rest`
                  : 'Select the staging bucket to purge',
            })
          : await vscode.window.showInputBox({
              title: `Purge gs://<bucket>/${prefix}`,
              prompt: 'Enter the staging bucket name',
            });
      if (!bucket) {
        return;
      }
      const confirm = await vscode.window.showWarningMessage(
        `Delete every object under gs://${bucket}/${prefix}? Ingestions still running would fail.`,
        'Delete',
      );
      if (confirm !== 'Delete') {
        return;
      }
      try {
        const removed = await purgeStagingPrefix(bucket, this.authService, context);
        vscode.window.showInformationMessage(`Removed ${removed} staged object(s).`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        vscode.window.showErrorMessage(`Failed to purge staging area: ${msg}`);
      }
    });

    this.registerCommand(
      'earthengine.deleteAsset',
      async (arg?: AssetTreeItem | string): Promise<boolean> => {
        const token = await this.authService.getToken();
        if (!token) {
          vscode.window.showErrorMessage('Not authenticated.');
          return false;
        }
        const name = await this.resolveAssetName(arg, 'Asset to delete');
        if (!name) {
          return false;
        }
        const confirm = await vscode.window.showWarningMessage(
          `Delete "${name.split('/').pop()}"? This action cannot be undone.`,
          'Delete',
        );
        if (confirm !== 'Delete') {
          return false;
        }
        try {
          await this.deleteAssetAt(name);
          vscode.window.showInformationMessage(`Asset "${name}" deleted.`);
          return true;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Failed to delete asset: ${msg}`);
          return false;
        }
      },
    );

    this.registerCommand(
      'earthengine.moveAsset',
      async (arg?: AssetTreeItem | string): Promise<boolean> => {
        const token = await this.authService.getToken();
        if (!token) {
          vscode.window.showErrorMessage('Not authenticated.');
          return false;
        }
        const source = await this.resolveAssetName(arg, 'Asset to move');
        if (!source) {
          return false;
        }
        const destination = await this.promptDestination('Move', source);
        if (!destination) {
          return false;
        }
        try {
          await this.moveAssetTo(source, destination);
          vscode.window.showInformationMessage(`Asset moved to "${destination}".`);
          return true;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Failed to move asset: ${msg}`);
          return false;
        }
      },
    );

    this.registerCommand(
      'earthengine.copyAsset',
      async (arg?: AssetTreeItem | string): Promise<boolean> => {
        const token = await this.authService.getToken();
        if (!token) {
          vscode.window.showErrorMessage('Not authenticated.');
          return false;
        }
        const source = await this.resolveAssetName(arg, 'Asset to copy');
        if (!source) {
          return false;
        }
        const destination = await this.promptDestination('Copy', source);
        if (!destination) {
          return false;
        }
        try {
          await this.copyAssetTo(source, destination);
          vscode.window.showInformationMessage(`Asset copied to "${destination}".`);
          return true;
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          vscode.window.showErrorMessage(`Failed to copy asset: ${msg}`);
          return false;
        }
      },
    );

    this.registerCommand(
      'earthengine.bulkAssetAction',
      async (action: string, names: string[]): Promise<boolean> => {
        if (!['delete', 'move', 'copy'].includes(action) || !names?.length) {
          return false;
        }
        const accessToken = await this.authService.getToken();
        if (!accessToken) {
          vscode.window.showErrorMessage('Not authenticated.');
          return false;
        }

        let targets: { source: string; destination: string }[] = [];
        if (action === 'delete') {
          const confirm = await vscode.window.showWarningMessage(
            `Delete ${names.length} assets? This action cannot be undone.`,
            'Delete',
          );
          if (confirm !== 'Delete') {
            return false;
          }
        } else {
          const verb = action === 'move' ? 'Move' : 'Copy';
          const defaultFolder = names[0].slice(0, names[0].lastIndexOf('/'));
          const folder = await vscode.window.showInputBox({
            prompt: `${verb} ${names.length} assets into a folder or image collection (missing destination created as a folder)`,
            value: defaultFolder,
            validateInput: (value) =>
              /^projects\/[^/]+\/assets(?:\/.+)?$/.test(value.trim().replace(/\/+$/, ''))
                ? null
                : 'Enter a full Earth Engine destination folder or image collection path',
          });
          if (folder === undefined) {
            return false;
          }
          const destinationFolder = folder.trim().replace(/\/+$/, '');
          try {
            targets = bulkAssetDestinations(names, destinationFolder);
            await vscode.window.withProgress(
              {
                location: vscode.ProgressLocation.Notification,
                title: 'Preparing destination…',
              },
              () => ensureFolder(destinationFolder, accessToken, true),
            );
          } catch (err) {
            vscode.window.showErrorMessage((err as Error).message);
            return false;
          }
        }

        let completed = 0;
        let attempted = 0;
        let cancelled = false;
        const failures: string[] = [];
        const operation = action === 'copy' ? 'Copying' : action === 'move' ? 'Moving' : 'Deleting';
        await vscode.window.withProgress(
          {
            location: vscode.ProgressLocation.Notification,
            title: `${operation} ${names.length} assets`,
            cancellable: true,
          },
          async (progress, cancellationToken) => {
            for (const [index, name] of names.entries()) {
              if (cancellationToken.isCancellationRequested) {
                cancelled = true;
                break;
              }
              progress.report({ message: `${operation} ${name}` });
              try {
                const token = await this.authService.getToken();
                if (!token) {
                  throw new Error('Not authenticated.');
                }
                const normalizedName = this.normalizeAssetPath(name);
                const report = (assetName: string) => progress.report({ message: assetName });
                if (action === 'delete') {
                  await deleteAsset(normalizedName, token, report);
                } else {
                  const destination = this.normalizeAssetPath(targets[index].destination);
                  const transfer = action === 'move' ? moveAsset : copyAsset;
                  await transfer(normalizedName, destination, token, report);
                }
                completed++;
              } catch (err) {
                failures.push(`${name}: ${err instanceof Error ? err.message : String(err)}`);
              }
              attempted++;
              progress.report({
                message: `Processed ${attempted}/${names.length} assets`,
                increment: 100 / names.length,
              });
            }
          },
        );
        this.provider.refresh();
        if (failures.length) {
          const summary = failures.slice(0, 3).join('; ');
          vscode.window.showWarningMessage(
            `${completed} of ${names.length} assets ${action === 'copy' ? 'copied' : action === 'move' ? 'moved' : 'deleted'}.${attempted < names.length ? ` ${names.length - attempted} not processed.` : ''} Failed: ${summary}${failures.length > 3 ? ` (and ${failures.length - 3} more)` : ''}`,
          );
        } else if (cancelled) {
          vscode.window.showInformationMessage(
            `Stopped after ${operation.toLowerCase()} ${completed} of ${names.length} assets. ${names.length - attempted} not processed.`,
          );
        } else {
          vscode.window.showInformationMessage(
            `${completed} assets ${action === 'copy' ? 'copied' : action === 'move' ? 'moved' : 'deleted'}.`,
          );
        }
        return completed > 0;
      },
    );

    context.subscriptions.push(this);
  }

  // ==================================================================
  // PROGRAMMATIC API
  // ==================================================================

  /**
   * Deletes an asset (containers recursively) without prompting, then refreshes the tree.
   * @returns The full asset name that was deleted.
   */
  async deleteAssetAt(path: string): Promise<string> {
    const name = this.normalizeAssetPath(path);
    await this.runWithProgress('Deleting asset…', name, (token, report) =>
      deleteAsset(name, token, report),
    );
    return name;
  }

  /**
   * Moves an asset (containers recursively) without prompting, then refreshes the tree.
   * @returns The full source and destination names.
   */
  async moveAssetTo(
    sourcePath: string,
    destinationPath: string,
  ): Promise<{ source: string; destination: string }> {
    const source = this.normalizeAssetPath(sourcePath);
    const destination = this.normalizeAssetPath(destinationPath);
    await this.runWithProgress('Moving asset…', source, (token, report) =>
      moveAsset(source, destination, token, report),
    );
    return { source, destination };
  }

  /**
   * Copies an asset (containers recursively) without prompting, then refreshes the tree.
   * @returns The full source and destination names.
   */
  async copyAssetTo(
    sourcePath: string,
    destinationPath: string,
  ): Promise<{ source: string; destination: string }> {
    const source = this.normalizeAssetPath(sourcePath);
    const destination = this.normalizeAssetPath(destinationPath);
    await this.runWithProgress('Copying asset…', source, (token, report) =>
      copyAsset(source, destination, token, report),
    );
    return { source, destination };
  }

  /** Runs an asset operation under a progress notification, then refreshes the tree. */
  private async runWithProgress(
    title: string,
    source: string,
    operation: (token: string, report: (assetName: string) => void) => Promise<unknown>,
  ): Promise<void> {
    const token = await this.authService.getToken();
    if (!token) {
      throw new Error('Not authenticated.');
    }
    await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title },
      (progress) => {
        progress.report({ message: source });
        return operation(token, (assetName) => progress.report({ message: assetName }));
      },
    );
    this.provider.refresh();
  }

  /** Expands a bare or relative path into a full "projects/…/assets/…" path. */
  private normalizeAssetPath(path: string): string {
    const trimmed = path.trim().replace(/^\/+|\/+$/g, '');
    if (trimmed.startsWith('projects/')) {
      return trimmed;
    }
    const profile = this.authService.currentProfile;
    if (!profile) {
      throw new Error('No active Earth Engine profile.');
    }
    return `projects/${profile.project}/assets/${trimmed}`;
  }

  /**
   * Resolves the target asset name from a tree item, a raw path string
   * (sent by the Asset Manager panel), or an input box (command palette).
   */
  private async resolveAssetName(
    arg: AssetTreeItem | string | undefined,
    prompt: string,
  ): Promise<string | undefined> {
    if (typeof arg === 'string') {
      return this.normalizeAssetPath(arg);
    }
    if (arg?.asset?.name) {
      return arg.asset.name;
    }
    const input = await vscode.window.showInputBox({
      prompt,
      placeHolder: 'path/to/asset or projects/my-project/assets/path',
      validateInput: (value) => (value.trim() ? null : 'Asset path is required'),
    });
    return input ? this.normalizeAssetPath(input) : undefined;
  }

  /** Prompts for a destination path, pre-filled with the source path. */
  private async promptDestination(verb: string, source: string): Promise<string | undefined> {
    const input = await vscode.window.showInputBox({
      prompt: `${verb} "${source}" to`,
      value: source,
      valueSelection: [source.lastIndexOf('/') + 1, source.length],
      validateInput: (value) => {
        if (!value.trim()) {
          return 'Destination path is required';
        }
        const normalized = this.normalizeAssetPath(value);
        if (normalized === source || normalized.startsWith(source + '/')) {
          return 'Destination cannot be the source or inside it';
        }
        return null;
      },
    });
    return input ? this.normalizeAssetPath(input) : undefined;
  }
}
