@echo off
chcp 65001 >nul
title RockSell 2FA
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo Node.js nao encontrado. Instale em https://nodejs.org
    pause
    exit /b 1
)

node -e "const fs=require('fs');const pkg=require('./package.json');const ok=Object.keys(pkg.dependencies||{}).every(d=>fs.existsSync('node_modules/'+d+'/package.json'));process.exit(ok?0:1)"
if errorlevel 1 (
    echo Instalando dependencias...
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo Falha ao instalar as dependencias.
        pause
        exit /b 1
    )
)

node index.js

echo.
echo O bot foi encerrado.
pause
