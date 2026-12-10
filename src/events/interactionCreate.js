const { MessageFlags } = require('discord.js');
const painel = require('../db/painel.json');
const { format } = require('../handlers/emojis');
const painelCommand = require('../commands/painel');

async function handleInteraction(interaction) {
  try {
    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'painel') await painelCommand.execute(interaction);
      if (interaction.commandName === 'codigo') await painelCommand.openModal(interaction);
      return;
    }

    if (interaction.isButton()) {
      if (interaction.customId === 'pegar_codigo') await painelCommand.openModal(interaction);
      return;
    }

    if (interaction.isModalSubmit()) {
      if (interaction.customId === 'modal_2fa') await painelCommand.handleModal(interaction);
    }
  } catch (error) {
    console.error(`[RockSell] Erro na interacao: ${error.message}`);

    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction
        .reply({ content: format(painel.erros.generico), flags: MessageFlags.Ephemeral })
        .catch(() => {});
    }
  }
}

module.exports = { handleInteraction };
