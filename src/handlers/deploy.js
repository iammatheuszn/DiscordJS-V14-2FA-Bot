const { InteractionContextType, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const painel = require('../db/painel.json');

function buildCommand() {
  return new SlashCommandBuilder()
    .setName('painel')
    .setDescription(painel.comando.descricao)
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setContexts(InteractionContextType.Guild);
}

async function deployCommands(client) {
  const commands = await client.application.commands.set([buildCommand().toJSON()]);
  console.log(`[RockSell] Comando registrado: ${commands.map((command) => `/${command.name}`).join(', ')}`);
}

module.exports = { deployCommands };
