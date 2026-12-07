const path = require('node:path');
const {
  ActionRowBuilder,
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} = require('discord.js');
const painel = require('../db/painel.json');
const { format } = require('./emojis');

const assetsPath = path.join(__dirname, '..', 'db', 'assets');

function buildPanel() {
  const bannerName = painel.banner ? path.basename(painel.banner) : null;
  const embed = new EmbedBuilder()
    .setColor(0x2c2c2f)
    .setTitle(painel.conteudo.titulo)
    .setDescription(format(painel.conteudo.corpo));

  if (bannerName) embed.setImage(`attachment://${bannerName}`);

  const codeButton = new ButtonBuilder()
    .setCustomId('pegar_codigo')
    .setLabel(painel.botoes.codigo)
    .setStyle(ButtonStyle.Secondary);

  const siteButton = new ButtonBuilder()
    .setLabel(painel.botoes.site)
    .setStyle(ButtonStyle.Link)
    .setURL(painel.site);

  const row = new ActionRowBuilder().addComponents(codeButton, siteButton);
  const files = bannerName ? [new AttachmentBuilder(path.join(assetsPath, bannerName), { name: bannerName })] : [];

  return { embeds: [embed], components: [row], files };
}

function buildCodeView(code, resetAt) {
  const title = painel.codigo.titulo.replaceAll('{codigo}', code);
  const reset = painel.codigo.reset.replaceAll('{timestamp}', String(resetAt));

  return new EmbedBuilder()
    .setColor(0x2c2c2f)
    .setTitle(title)
    .setDescription(reset);
}

module.exports = { buildPanel, buildCodeView };
