const { InteractionContextType, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const painel = require('../db/painel.json');

// /painel: so administradores (ou o owner) publicam o painel no canal.
function buildPanelCommand() {
  return new SlashCommandBuilder()
    .setName('painel')
    .setDescription(painel.comando.descricao)
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setContexts(InteractionContextType.Guild);
}

// /codigo: livre para todo mundo, abre o modal direto (sem depender do painel).
function buildCodeCommand() {
  return new SlashCommandBuilder()
    .setName('codigo')
    .setDescription(painel.comando.descricaoCodigo)
    .setContexts(InteractionContextType.Guild);
}

async function deployCommands(client) {
  const commands = await client.application.commands.set([
    buildPanelCommand().toJSON(),
    buildCodeCommand().toJSON(),
  ]);
  console.log(`[RockSell] Comando registrado: ${commands.map((command) => `/${command.name}`).join(', ')}`);
}

module.exports = { deployCommands };
