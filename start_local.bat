@echo off
cd /d "%~dp0"
echo Starting local server at http://localhost:8080 ...
start "" http://localhost:8080
powershell -ExecutionPolicy Bypass -File "%~dp0start_server.ps1"
