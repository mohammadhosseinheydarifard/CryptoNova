@echo off
setlocal
cd /d "%~dp0"
start "CryptoNova Backend" cmd /k ""%~dp0start_backend.bat""
start "CryptoNova Frontend" cmd /k ""%~dp0start_frontend.bat""
