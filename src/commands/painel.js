const {
  ActionRowBuilder,
  MessageFlags,
  ModalBuilder,
  PermissionFlagsBits,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');
const config = require('../../config.json');
const painel = require('../db/painel.json');
const { buildPanel, buildCodeView } = require('../handlers/panel');
const { format } = require('../handlers/emojis');
const { normalizeSecret, generateCode } = require('../handlers/totp');

const ownerId = String(config.ownerId ?? '').trim();
const closedCodes = new Set([10008, 10015, 10062, 50027]);

function nextResetTimestamp(now, period) {
  return (Math.floor(now / (period * 1000)) + 1) * period;
}

function hasPanelAccess(interaction) {
  const isAdministrator = Boolean(interaction.memberPermissions?.has(PermissionFlagsBits.Administrator));
  const isOwner = interaction.user.id === ownerId;

  return isAdministrator || isOwner;
}

async function execute(interaction) {
  if (!hasPanelAccess(interaction)) {
    await interaction.reply({ content: format(painel.erros.semPermissao), flags: MessageFlags.Ephemeral });
    return;
  }

  const panel = buildPanel();

  await interaction.reply({
    content: painel.confirmacao,
    flags: MessageFlags.Ephemeral,
  });

  const channel = interaction.channel;

  try {
    if (!channel || typeof channel.send !== 'function') {
      throw new Error('Canal indisponivel');
    }

    await channel.send({
      embeds: panel.embeds,
      components: panel.components,
      files: panel.files,
    });
  } catch (error) {
    console.error(`[RockSell] Falha ao enviar o painel: ${error.message}`);
    await interaction.editReply({ content: format(painel.erros.generico) }).catch(() => {});
  }
}

// Sem checagem de permissao: o modal e o codigo sao para todos (botao do painel ou /codigo).
async function openModal(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('modal_2fa')
    .setTitle(painel.modal.titulo)
    .addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId('chave_2fa')
          .setLabel(painel.modal.campo)
          .setStyle(TextInputStyle.Short)
          .setMinLength(8)
          .setMaxLength(200)
          .setRequired(true),
      ),
    );

  await interaction.showModal(modal);
}

function startCodeLoop(interaction, secret, initialCode) {
  const period = Number(painel.tempo.periodo) || 30;
  const interval = Number(painel.tempo.atualizacao) || 1500;
  const limit = Number(painel.tempo.duracaoMaxima) || 840000;
  const startedAt = Date.now();
  let lastCode = initialCode;
  let editing = false;

  const timer = setInterval(async () => {
    if (Date.now() - startedAt >= limit) {
      clearInterval(timer);
      return;
    }

    if (editing) return;

    const now = Date.now();
    const code = generateCode(secret, now, period);

    if (code === lastCode) return;

    editing = true;

    try {
      await interaction.editReply({ embeds: [buildCodeView(code, nextResetTimestamp(now, period))] });
      lastCode = code;
    } catch (error) {
      if (closedCodes.has(error.code) || error.status === 404) {
        clearInterval(timer);
      } else {
        console.error(`[RockSell] Falha ao atualizar o codigo 2FA: ${error.message}`);
      }
    } finally {
      editing = false;
    }
  }, interval);

  timer.unref();
}

// Sem checagem de permissao: qualquer pessoa que enviou o modal recebe o proprio codigo.
async function handleModal(interaction) {
  const secret = normalizeSecret(interaction.fields.getTextInputValue('chave_2fa'));

  if (!secret) {
    await interaction.reply({ content: format(painel.erros.chaveInvalida), flags: MessageFlags.Ephemeral });
    return;
  }

  const period = Number(painel.tempo.periodo) || 30;
  const now = Date.now();
  const code = generateCode(secret, now, period);

  await interaction.reply({
    embeds: [buildCodeView(code, nextResetTimestamp(now, period))],
    flags: MessageFlags.Ephemeral,
  });

  startCodeLoop(interaction, secret, code);
}

module.exports = { execute, openModal, handleModal, hasPanelAccess };
