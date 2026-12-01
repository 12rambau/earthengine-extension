/**
 * @module esbuild
 * Build script: bundles the extension with esbuild, inlining WebView templates,
 * stylesheets and client scripts as text (see the loader config and the
 * webview-script-text plugin).
 */

const esbuild = require('esbuild');
const sveltePlugin = require('esbuild-svelte');
const path = require('path');
const fs = require('fs');
const { generateManifest, watchManifest } = require('./scripts/generateManifest.js');

const production = process.argv.includes('--production');
const watch = process.argv.includes('--watch');

// ===========================================================================
// ASSET ICON COLORS — single source of truth for sidebar SVGs + webview CSS
// ===========================================================================
const ASSET_ICON_COLORS = {
  image_collection: '#3b82f6',
  image: '#f79000',
  table: '#22c55e',
};

/**
 * Regenerates resources/icons/*.svg from ASSET_ICON_COLORS + @mdi/js paths.
 * CSS variables are NOT written to source files; see webviewCssPlugin instead.
 */
function generateAssetIcons() {
  const { mdiImage, mdiImageMultiple, mdiTableMultiple } = require('@mdi/js');

  const icons = [
    { file: 'image', path: mdiImage, color: ASSET_ICON_COLORS.image },
    { file: 'image-multiple', path: mdiImageMultiple, color: ASSET_ICON_COLORS.image_collection },
    { file: 'table-multiple', path: mdiTableMultiple, color: ASSET_ICON_COLORS.table },
  ];

  const svgDir = path.join(__dirname, 'resources', 'icons');
  fs.mkdirSync(svgDir, { recursive: true });
  for (const { file, path: d, color } of icons) {
    fs.writeFileSync(
      path.join(svgDir, `${file}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${color}" d="${d}"/></svg>`,
    );
  }
}

/**
 * Copies the gdal3.js runtime assets next to the bundle. The WebAssembly module
 * and its data archive are loaded from disk at runtime, so they cannot be
 * inlined by esbuild; `vectorToShapefile.ts` points GDAL at this directory.
 */
function copyGdalAssets() {
  const source = path.dirname(require.resolve('gdal3.js/package.json'));
  const from = path.join(source, 'dist', 'package');
  const to = path.join(__dirname, 'dist', 'gdal');
  fs.mkdirSync(to, { recursive: true });
  for (const file of ['gdal3WebAssembly.wasm', 'gdal3WebAssembly.data']) {
    fs.copyFileSync(path.join(from, file), path.join(to, file));
  }
}

/** Inlines codicon.ttf as a base64 data URL inside codicon.css so the font works in bundled WebViews. */
const codiconsInlinePlugin = {
  name: 'codicons-inline',
  setup(build) {
    build.onLoad({ filter: /codicon\.css$/ }, (args) => {
      if (!args.path.includes('@vscode/codicons')) return null;
      const css = fs.readFileSync(args.path, 'utf8');
      const ttfPath = path.join(path.dirname(args.path), 'codicon.ttf');
      const ttfBase64 = fs.readFileSync(ttfPath).toString('base64');
      const inlined = css.replace(
        /url\("\.\/codicon\.ttf[^"]*"\)/,
        `url("data:font/truetype;base64,${ttfBase64}")`,
      );
      return { contents: inlined, loader: 'text' };
    });
  },
};

/** Inlines the PNGs referenced by leaflet.css as base64 data URLs so the bundled WebView needs no CDN. */
const leafletCssInlinePlugin = {
  name: 'leaflet-css-inline',
  setup(build) {
    build.onLoad({ filter: /leaflet\.css$/ }, (args) => {
      if (!args.path.includes('leaflet')) return null;
      const css = fs.readFileSync(args.path, 'utf8');
      const imagesDir = path.join(path.dirname(args.path), 'images');
      // `url(#default#VML)` is an IE behaviour selector, not an asset — leave it alone.
      const inlined = css.replace(/url\(images\/([^)]+)\)/g, (match, file) => {
        const assetPath = path.join(imagesDir, file);
        if (!fs.existsSync(assetPath)) return match;
        const base64 = fs.readFileSync(assetPath).toString('base64');
        return `url("data:image/png;base64,${base64}")`;
      });
      return { contents: inlined, loader: 'text' };
    });
  },
};

/** Appends the generated --vscee-color-* variables to webview.css at bundle time. */
const webviewCssPlugin = {
  name: 'webview-css',
  setup(build) {
    build.onLoad({ filter: /webview\.css$/ }, (args) => {
      const base = fs.readFileSync(args.path, 'utf8');
      const generated =
        `:root {\n` +
        `  --vscee-color-image-collection: ${ASSET_ICON_COLORS.image_collection};\n` +
        `  --vscee-color-image:            ${ASSET_ICON_COLORS.image};\n` +
        `  --vscee-color-table:            ${ASSET_ICON_COLORS.table};\n` +
        `}`;
      return { contents: base + '\n' + generated, loader: 'text' };
    });
  },
};

/** Bundles Monaco's editor worker as text for the inline WebView script. */
const monacoWorkerTextPlugin = {
  name: 'monaco-worker-text',
  setup(build) {
    build.onResolve({ filter: /^monaco-worker-text$/ }, () => ({
      path: 'monaco-worker-text',
      namespace: 'monaco-worker-text',
    }));
    build.onLoad({ filter: /.*/, namespace: 'monaco-worker-text' }, async () => {
      const result = await esbuild.build({
        entryPoints: [require.resolve('monaco-editor/editor/editor.worker')],
        bundle: true,
        format: 'iife',
        platform: 'browser',
        write: false,
        minify: production,
        metafile: true,
      });
      return {
        contents: `export default ${JSON.stringify(result.outputFiles[0].text).replace(/</g, '\\u003c')};`,
        loader: 'js',
        watchFiles: Object.keys(result.metafile.inputs),
      };
    });
  },
};

/**
 * Svelte root components are bundled into a self-contained IIFE and returned
 * as a text string so the host can inline them in the WebView HTML shell.
 *
 * A virtual bootstrap (`mount(App, ...)`) is generated on-the-fly so the
 * component file itself needs no bootstrap wrapper.
 *
 * @type {import('esbuild').Plugin}
 */
const webviewScriptTextPlugin = {
  name: 'webview-script-text',

  setup(build) {
    build.onLoad({ filter: /\.(svelte|webview\.[jt]s)$/ }, async (args) => {
      let buildOptions;
      if (args.path.endsWith('.svelte')) {
        // Generate a mount bootstrap so the component file needs no wrapper.
        const bootstrap = [
          `import { mount } from 'svelte';`,
          `import App from ${JSON.stringify(args.path)};`,
          `mount(App, { target: document.getElementById('app') });`,
        ].join('\n');
        buildOptions = {
          stdin: { contents: bootstrap, resolveDir: path.dirname(args.path), loader: 'js' },
        };
      } else {
        buildOptions = { entryPoints: [args.path] };
      }
      const result = await esbuild.build({
        ...buildOptions,
        bundle: true,
        format: 'iife',
        platform: 'browser',
        write: false,
        outdir: 'out',
        minify: production,
        sourcemap: false,
        metafile: true,
        loader: { '.ttf': 'dataurl', '.woff': 'dataurl', '.woff2': 'dataurl' },
        plugins: [monacoWorkerTextPlugin, sveltePlugin({ compilerOptions: { css: 'injected' } })],
      });
      const script = result.outputFiles.find((file) => file.path.endsWith('.js'))?.text;
      const css = result.outputFiles.find((file) => file.path.endsWith('.css'))?.text;
      if (!script) throw new Error(`No script generated for ${args.path}`);
      return {
        contents: css
          ? `const style = document.createElement('style'); style.textContent = ${JSON.stringify(css).replace(/</g, '\\u003c')}; document.head.appendChild(style);\n${script}`
          : script,
        loader: 'text',
        // Propagate all bundled inputs so the outer watcher re-runs when any
        // component file changes.
        watchFiles: Object.keys(result.metafile.inputs),
      };
    });
  },
};

/**
 * @type {import('esbuild').Plugin}
 */
const esbuildProblemMatcherPlugin = {
  name: 'esbuild-problem-matcher',

  setup(build) {
    build.onStart(() => {
      console.log('[watch] build started');
    });
    build.onEnd((result) => {
      result.errors.forEach(({ text, location }) => {
        console.error(`✘ [ERROR] ${text}`);
        console.error(`    ${location.file}:${location.line}:${location.column}:`);
      });
      console.log('[watch] build finished');
    });
  },
};

async function main() {
  generateManifest();
  generateAssetIcons();
  copyGdalAssets();

  const ctx = await esbuild.context({
    entryPoints: ['src/extension.ts'],
    bundle: true,
    format: 'cjs',
    minify: production,
    sourcemap: !production,
    sourcesContent: false,
    platform: 'node',
    outfile: 'dist/extension.js',
    external: ['vscode'],
    // WebView templates and stylesheets are imported as plain strings
    loader: { '.css': 'text' },
    logLevel: 'silent',
    plugins: [
      codiconsInlinePlugin,
      leafletCssInlinePlugin,
      webviewCssPlugin,
      webviewScriptTextPlugin,
      esbuildProblemMatcherPlugin,
    ],
  });
  if (watch) {
    watchManifest();
    await ctx.watch();
  } else {
    await ctx.rebuild();
    await ctx.dispose();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
