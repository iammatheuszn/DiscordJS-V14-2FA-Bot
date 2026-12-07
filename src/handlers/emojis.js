const fs = require('node:fs');
const path = require('node:path');

const emojisPath = path.join(__dirname, '..', 'db', 'emojis.json');
const assetsPath = path.join(__dirname, '..', 'db', 'assets');

const cache = new Map();

function loadDefinitions() {
  return JSON.parse(fs.readFileSync(emojisPath, 'utf8'));
}

function saveDefinitions(definitions) {
  fs.writeFileSync(emojisPath, `${JSON.stringify(definitions, null, 2)}\n`, 'utf8');
}

function renderEmoji(name, id, animated) {
  return animated ? `<a:${name}:${id}>` : `<:${name}:${id}>`;
}

function primeCache() {
  const definitions = loadDefinitions();

  for (const [key, definition] of Object.entries(definitions)) {
    if (definition.id) {
      const animated = path.extname(definition.file || '').toLowerCase() === '.gif';
      cache.set(key, renderEmoji(definition.name, definition.id, animated));
    } else {
      cache.set(key, definition.fallback || '');
    }
  }
}

primeCache();

async function setupEmojis(client) {
  const definitions = loadDefinitions();
  let changed = false;
  let available = null;

  try {
    available = await client.application.emojis.fetch();
  } catch (error) {
    console.error(`[RockSell] Nao foi possivel listar os emojis do bot: ${error.message}`);
  }

  for (const [key, definition] of Object.entries(definitions)) {
    let emoji = null;

    if (available) {
      emoji = available.get(definition.id) || available.find((item) => item.name === definition.name) || null;

      if (!emoji) {
        const filePath = path.join(assetsPath, definition.file);

        if (fs.existsSync(filePath)) {
          try {
            emoji = await client.application.emojis.create({ attachment: filePath, name: definition.name });
            console.log(`[RockSell] Emoji adicionado: ${definition.name}`);
          } catch (error) {
            console.error(`[RockSell] Falha ao adicionar o emoji ${definition.name}: ${error.message}`);
          }
        }
      }

      if (emoji && definition.id !== emoji.id) {
        definition.id = emoji.id;
        changed = true;
      }
    }

    if (emoji) {
      cache.set(key, renderEmoji(emoji.name, emoji.id, emoji.animated));
    } else if (definition.id) {
      cache.set(key, renderEmoji(definition.name, definition.id, path.extname(definition.file || '').toLowerCase() === '.gif'));
    } else {
      cache.set(key, definition.fallback || '');
    }
  }

  if (changed) saveDefinitions(definitions);

  return cache;
}

function format(text) {
  return String(text ?? '').replace(/\{([a-z0-9_]+)\}/gi, (match, key) => {
    const emoji = cache.get(key);
    return emoji === undefined ? match : emoji;
  });
}

function getEmoji(key) {
  return cache.get(key) || '';
}

module.exports = { setupEmojis, format, getEmoji };
