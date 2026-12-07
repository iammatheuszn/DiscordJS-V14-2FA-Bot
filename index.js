const { ActivityType, Client, GatewayIntentBits } = require('discord.js');
const config = require('./config.json');
const { setupEmojis } = require('./src/handlers/emojis');
const { deployCommands } = require('./src/handlers/deploy');
const { handleInteraction } = require('./src/events/interactionCreate');

const asciiArt = [
  '▄▄▄▀▀▀█    ▄▄▄▀▀▀█',
  ' █   █      █   █',
  ' █ ░ █▄▄▄   █ ░ █                 ▀▄▄▄▄▄▄▄▀     ▀▄▄▄▄▄▄▄▀     ▄▀▀█▀▀█▀▄▄',
  ' █░▒░▀▓█▀▀  █░▒░█                ██▓██▀██▓██   ██▓██▀██▓██   █ ░▒█  ▒█▓█░',
  ' █▒▓▒██░█   █▒▓▒▄▀▀▓▄▄▄■▄       █▓▒▓     ▓▒▓█ █▓▒▓     ▓▒▓█ █▒░▒░░  ▀░▀▀▀',
  ' █▓█▓░▒▀    █▓█▓░  ▐▐░▓█▌▌      █▒░▒▓   ▓▒░▒█ █▒░▒▓   ▓▒░▒█   ▀▀▀▀▀▄▄▄▄▄',
  ' █ ░ ▒░     █ ░ ▒   █▓▒▓█░      █░ ░▓   ▓░ ░█ █░ ░▓   ▓░ ░█  ▄▄▄▄▄  ▐░▓█▓█',
  ' █░▒░▓▓▄■▄  █░▒░▓   █▒░░▒▒       █ ░▒ ▄ ▒░ █  ██ ░▒ ▄ ▒░ █  ▐▓▒░░▒▄ ▄▒░ █▀',
  ' ■▀▀▀▄▀▀▀▀  █▀▀▀    █░▄▄▄▓        ▀▄▄▄■▄▄▄▀   █░█░■▄■▄▄▄▀     ▀▀▀▀▄▄▄▄▀',
  '▀▀         ▀▀     ■▀▀▀                        █▒█▒█',
  '                                              █▓▄▓█',
  '                                              ▀▀▀▀▀',
].join('\n');

console.log(asciiArt);
console.log();

const token = String(config.token ?? '').trim();
const ownerId = String(config.ownerId ?? '').trim();

if (!token) {
  console.error('[RockSell] Preencha o token do bot no config.json.');
  process.exit(1);
}

if (!/^\d{17,20}$/.test(ownerId)) {
  console.error('[RockSell] Preencha o ownerId no config.json.');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('clientReady', async (readyClient) => {
  console.log(`[RockSell] Conectado como ${readyClient.user.tag}`);

  try {
    await setupEmojis(readyClient);
  } catch (error) {
    console.error(`[RockSell] Falha ao configurar os emojis: ${error.message}`);
  }

  try {
    await deployCommands(readyClient);
  } catch (error) {
    console.error(`[RockSell] Falha ao registrar os comandos: ${error.message}`);
  }

  readyClient.user.setPresence({
    status: 'online',
    activities: [{ name: '2FA | 2fa.zone', type: ActivityType.Watching }],
  });
});

client.on('interactionCreate', (interaction) => {
  handleInteraction(interaction);
});

client.on('error', (error) => {
  console.error(`[RockSell] Erro no cliente: ${error.message}`);
});

const shutdown = () => {
  client.destroy();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

client.login(token).catch((error) => {
  console.error(`[RockSell] Falha ao conectar: ${error.message}`);
  process.exit(1);
});