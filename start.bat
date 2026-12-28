@echo off
setlocal
cd /d "%~dp0"
set "NODE_BIN=node"
where node >nul 2>nul
if errorlevel 1 (
  if exist "D:\nodejs\node.exe" (
    set "NODE_BIN=D:\nodejs\node.exe"
  ) else (
    echo [ERROR] Node.js not found. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
  )
)
"%NODE_BIN%" "%~dp0server.js" --open
pause
