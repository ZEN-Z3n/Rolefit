@echo off
setlocal
title Rolefit - Qwen3 8B Edition
cd /d "%~dp0"
if not exist "studio.py" goto unzip
if exist "%USERPROFILE%\anaconda3\python.exe" (
 "%USERPROFILE%\anaconda3\python.exe" -c "import sys; sys.exit(sys.version_info < (3,11))" 2>nul
 if not errorlevel 1 goto conda
)
python -c "import sys; sys.exit(sys.version_info < (3,11))" >nul 2>&1
if not errorlevel 1 goto python
py -3 -c "import sys; sys.exit(sys.version_info < (3,11))" >nul 2>&1
if not errorlevel 1 goto py
echo Python 3.11 or newer is needed. See the guide included here.
pause
exit /b 1
:conda
"%USERPROFILE%\anaconda3\python.exe" -B studio.py
goto done
:python
python -B studio.py
goto done
:py
py -3 -B studio.py
goto done
:unzip
echo Extract the entire ZIP before starting Rolefit.
pause
exit /b 1
:done
if errorlevel 1 pause
