@echo off
setlocal
cd /d "%~dp0"
if exist "%~dp0node.exe" (
  set "CDM_NODE=%~dp0node.exe"
) else (
  where node.exe >nul 2>&1 || (
    echo Node.js nao encontrado. Use o pacote de contingencia com Node incluido.
    pause
    exit /b 1
  )
  set "CDM_NODE=node.exe"
)
"%CDM_NODE%" servir.mjs 4178 --open
if errorlevel 1 pause
