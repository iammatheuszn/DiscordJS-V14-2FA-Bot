# RockSell 2FA

Bot de Discord feito com Discord.js v14 para geração de códigos 2FA (TOTP), com painel administrativo, mensagens efêmeras e emojis personalizados.

## Sobre

O RockSell 2FA disponibiliza um painel no Discord com um modal para inserir a chave 2FA e receber um código temporário de 6 dígitos. Publicar o painel no canal é uma ação de administrador, mas usar o modal e ver o próprio código é liberado para qualquer membro. O código é gerado localmente pelo bot, sem enviar a chave para serviços externos.

## Funcionalidades

- Comando `/painel` restrito a administradores e ao owner configurado (só publica o painel).
- Comando `/codigo` livre para qualquer membro: abre o modal direto, sem depender do painel.
- Botão `Pegar Código` do painel também livre para qualquer membro.
- Confirmação efêmera e painel com embed, banner e botões.
- Modal para inserir a chave 2FA secreta, sem checagem de permissão.
- Geração de código TOTP de 6 dígitos, com período de 30 segundos.
- Mensagem do código efêmera, editada apenas quando o código muda.
- Timestamp relativo do Discord, atualizado automaticamente pelo cliente.
- Botão `🌐 Site 2FA` apontando para https://2fa.zone.
- Upload automático dos emojis personalizados na primeira execução.

## Requisitos

- Node.js 20 ou superior.
- npm.
- Discord.js v14 (instalado pelo npm).
- Um bot criado no Discord Developer Portal.
- Permissões no servidor: Ver Canal, Enviar Mensagens, Inserir Links, Anexar Arquivos e Usar Emojis Externos.
- Escopos de convite: `bot` e `applications.commands`.

## Instalação

1. Clone o repositório:

```bash
git clone https://github.com/iammatheuszn/DiscordJS-V14-2FA-Bot.git
cd DiscordJS-V14-2FA-Bot
```

2. Instale as dependências:

```bash
npm install
```

3. Crie o seu `config.json` a partir do exemplo:

```bash
copy config.json.example config.json
```

No Linux/macOS, use:

```bash
cp config.json.example config.json
```

Depois preencha `token` e `ownerId`:

```json
{
  "token": "SEU_TOKEN",
  "ownerId": "SEU_ID"
}
```

- `token`: token do bot, obtido no Discord Developer Portal.
- `ownerId`: ID do usuário que também poderá usar o painel, além dos administradores.

4. Inicie o bot:

- Windows: execute `start.bat`.
- Ou use `npm start`.

O `start.bat` verifica o Node.js, instala as dependências quando necessário e inicia o bot.

## Configuração

- `config.json.example` — modelo com placeholders para criar o arquivo local.
- `config.json` — token e ownerId. Não versionar este arquivo.
- `src/db/painel.json` — textos do painel, banner, botões, modal, tempos e mensagens de erro.
- `src/db/emojis.json` — definições dos emojis personalizados. Os IDs são preenchidos automaticamente na primeira execução.
- `src/db/assets/` — imagens usadas pelo painel e pelos emojis.

Os emojis são criados como emojis de aplicação do bot. Se já existir um emoji com o mesmo nome, o bot reutiliza e salva o ID. Para criar novamente, deixe o campo `id` vazio.

## Estrutura

```text
.
├── index.js
├── start.bat
├── package.json
├── config.json.example
├── LICENSE
├── README.md
└── src
    ├── commands
    │   └── painel.js
    ├── db
    │   ├── assets
    │   ├── emojis.json
    │   └── painel.json
    ├── events
    │   └── interactionCreate.js
    └── handlers
        ├── deploy.js
        ├── emojis.js
        ├── panel.js
        └── totp.js
```

## Comandos

### `/painel`

Envia o painel de geração de códigos 2FA. Apenas administradores do servidor ou o usuário definido em `ownerId` podem publicar o painel.

Ao clicar em **Pegar Código**, o bot abre um modal para a chave secreta. Qualquer membro pode clicar nesse botão e receber o código, sem precisar de permissão.

### `/codigo`

Abre o mesmo modal diretamente, sem precisar do painel publicado. Livre para qualquer membro do servidor.

A resposta com o código é efêmera e só pode ser vista pelo usuário que abriu o modal.

## Como funciona

- A chave é normalizada e o código é gerado com TOTP (RFC 6238, SHA-1, 6 dígitos, período de 30 segundos).
- A mensagem do código é editada somente quando o código muda. O tempo restante é exibido com `<t:...:R>` e atualizado pelo próprio Discord.
- Ao fechar a mensagem efêmera, a edição é interrompida.
- A atualização também para após o limite configurado em `src/db/painel.json` (padrão: 14 minutos).
- As chaves não são salvas em banco de dados; ficam apenas na memória durante a sessão do código.

## Segurança

- Nunca envie o `config.json` para o GitHub. Ele está no `.gitignore`.
- Não compartilhe sua chave 2FA com outras pessoas.
- Se o token for exposto, gere um novo token no Discord Developer Portal.
- O repositório é limpo: os IDs de emojis e os dados de execução não são versionados.

## Autor

Feito por [iammatheuszn](https://github.com/iammatheuszn).

Repositório: https://github.com/iammatheuszn/DiscordJS-V14-2FA-Bot

## Licença

Distribuído sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE).

Copyright (c) 2026 iammatheuszn.
