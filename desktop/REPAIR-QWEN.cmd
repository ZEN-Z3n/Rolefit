@echo off
setlocal
title Rolefit - Qwen3 8B repair
echo Use START.cmd for normal use. This repair step is only for a missing or damaged model.
echo This step needs internet and may download about 5.2 GB.
echo It will use the official Ollama registry. No resume or job description is sent.
echo Close the studio first. After installation reopen START.cmd.
choice /C YN /M "Download or repair qwen3:8b now"
if errorlevel 2 exit /b
where ollama >nul 2>&1
if errorlevel 1 (
 echo Install Ollama from https://ollama.com/download/windows and run this again.
 pause
 exit /b 1
)
set "OLLAMA_HOST=127.0.0.1:11434"
ollama pull qwen3:8b
if errorlevel 1 (
 echo Open Ollama from the Start menu and check your internet, then retry.
) else (
 echo Model ready. Reopen START.cmd.
)
pause
