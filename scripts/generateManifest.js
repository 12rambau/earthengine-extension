/** @module generateManifest - Assemble extension declarations into the root npm manifest. */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const manifestDirectory = path.join(root, 'manifest');
const packagePath = path.join(root, 'package.json');
const contributionKeys = [
  'icons',
  'configuration',
  'viewsContainers',
  'views',
  'commands',
  'languageModelTools',
  'chatSkills',
  'menus',
];

function readJson(filename) {
  try {
    return JSON.parse(fs.readFileSync(filename, 'utf8'));
  } catch (error) {
    throw new Error(`${path.relative(root, filename)}: ${error.message}`);
  }
}

function requireShape(value, array, label) {
  if (array ? !Array.isArray(value) : !value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be ${array ? 'an array' : 'an object'}`);
  }
}

function uniqueStrings(values, label) {
  const seen = new Set();
  for (const value of values) {
    if (typeof value !== 'string' || !value || seen.has(value)) {
      throw new Error(`${label}: missing, invalid, or duplicate value ${JSON.stringify(value)}`);
    }
    seen.add(value);
  }
  return seen;
}

function loadIndexedFiles(key) {
  const directory = path.join(manifestDirectory, key);
  const filenames = readJson(path.join(directory, 'index.json'));
  requireShape(filenames, true, `${key}/index.json`);
  uniqueStrings(filenames, `${key}/index.json`);
  for (const filename of filenames) {
    if (
      path.basename(filename) !== filename ||
      !filename.endsWith('.json') ||
      filename === 'index.json'
    ) {
      throw new Error(`Invalid ${key} filename: ${filename}`);
    }
  }
  const unlisted = fs
    .readdirSync(directory)
    .filter(
      (filename) =>
        filename.endsWith('.json') && filename !== 'index.json' && !filenames.includes(filename),
    );
  if (unlisted.length) {
    throw new Error(`Files missing from ${key}/index.json: ${unlisted.join(', ')}`);
  }
  return filenames.map((filename) => ({
    filename: `${key}/${filename}`,
    value: readJson(path.join(directory, filename)),
  }));
}

function loadDeclarations() {
  const activationEvents = readJson(path.join(manifestDirectory, 'activationEvents.json'));
  requireShape(activationEvents, true, 'activationEvents');
  uniqueStrings(activationEvents, 'activationEvents');

  const contributes = {};
  for (const key of contributionKeys) {
    if (key === 'commands') {
      contributes[key] = loadIndexedFiles(key).flatMap(({ filename, value }) => {
        requireShape(value, true, filename);
        for (const command of value) {
          requireShape(command, false, `${filename} command`);
        }
        return value;
      });
    } else if (key === 'languageModelTools') {
      contributes[key] = loadIndexedFiles(key).map(({ filename, value: tool }) => {
        requireShape(tool, false, filename);
        requireShape(tool.inputSchema, false, `${filename} inputSchema`);
        return tool;
      });
    } else {
      contributes[key] = readJson(path.join(manifestDirectory, `${key}.json`));
      requireShape(contributes[key], key === 'chatSkills', key);
    }
  }

  const commands = uniqueStrings(
    contributes.commands.map((command) => command.command),
    'Command IDs',
  );
  uniqueStrings(
    contributes.languageModelTools.map((tool) => tool.name),
    'Tool names',
  );
  uniqueStrings(
    contributes.languageModelTools.map((tool) => tool.toolReferenceName),
    'Tool references',
  );
  const views = [];
  for (const [container, entries] of Object.entries(contributes.views)) {
    requireShape(entries, true, `Views in ${container}`);
    views.push(...entries.map((view) => view.id));
  }
  uniqueStrings(views, 'View IDs');
  for (const [menu, entries] of Object.entries(contributes.menus)) {
    requireShape(entries, true, `Menu ${menu}`);
    for (const entry of entries) {
      for (const command of [entry.command, entry.alt].filter(Boolean)) {
        if (command.startsWith('earthengine.') && !commands.has(command)) {
          throw new Error(`Menu ${menu} references undeclared command ${command}`);
        }
      }
    }
  }
  return { activationEvents, contributes };
}

/** Generate only the owned manifest sections, or check for drift without writing. */
function generateManifest({ check = false } = {}) {
  const original = fs.readFileSync(packagePath, 'utf8');
  const manifest = JSON.parse(original);
  const declarations = loadDeclarations();
  const unknownKeys = Object.keys(manifest.contributes ?? {}).filter(
    (key) => !contributionKeys.includes(key),
  );
  if (unknownKeys.length) {
    throw new Error(
      `Add sources for unsupported contribution sections first: ${unknownKeys.join(', ')}`,
    );
  }
  manifest.activationEvents = declarations.activationEvents;
  manifest.contributes = declarations.contributes;
  const generated = `${JSON.stringify(manifest, null, 2)}\n`;
  if (generated === original) {
    return false;
  }
  if (check) {
    throw new Error(
      'package.json is out of sync with manifest/. Run npm run manifest:generate and commit both.',
    );
  }
  fs.writeFileSync(packagePath, generated);
  return true;
}

/** Watch declaration files, retaining the last valid manifest after invalid saves. */
function watchManifest() {
  let timer;
  const watcher = fs.watch(manifestDirectory, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        if (generateManifest()) {
          console.log('[manifest] Updated package.json; restart the Extension Development Host.');
        }
      } catch (error) {
        console.error(`[manifest] ${error.message}`);
      }
    }, 100);
  });
  watcher.on('error', (error) => console.error(`[manifest] Watch failed: ${error.message}`));
  return {
    close() {
      clearTimeout(timer);
      watcher.close();
    },
  };
}

module.exports = { generateManifest, watchManifest };

if (require.main === module) {
  try {
    const argumentsList = process.argv.slice(2);
    if (
      argumentsList.some((argument) => !['--check', '--watch'].includes(argument)) ||
      (argumentsList.includes('--check') && argumentsList.includes('--watch'))
    ) {
      throw new Error('Usage: node scripts/generateManifest.js [--check | --watch]');
    }
    const changed = generateManifest({ check: argumentsList.includes('--check') });
    console.log(`[manifest] ${changed ? 'Updated package.json' : 'package.json is up to date'}`);
    if (argumentsList.includes('--watch')) {
      watchManifest();
    }
  } catch (error) {
    console.error(`[manifest] ${error.message}`);
    process.exitCode = 1;
  }
}
