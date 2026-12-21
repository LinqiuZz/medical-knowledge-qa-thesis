@echo off
setlocal
cd /d "%~dp0"
set "PY=.venv\Scripts\python.exe"
if not exist "%PY%" (
  py -3.12 -m venv .venv
  if errorlevel 1 goto failed
)
"%PY%" -c "import pathlib,sys; from importlib.metadata import version; sys.exit(not all(version(k)==v for k,v in (s.split('==') for s in pathlib.Path('requirements.txt').read_text().splitlines() if s.strip())))" 2>nul
if errorlevel 1 (
  "%PY%" -m pip install -r requirements.txt
  if errorlevel 1 goto failed
)
echo Open http://127.0.0.1:8791/ after startup. Press Ctrl+C to stop.
"%PY%" -m uvicorn app.main:app --host 127.0.0.1 --port 8791 --no-access-log
if not errorlevel 1 exit /b 0
:failed
echo Startup failed. Check Python 3.12, dependencies and port 8791. See START_HERE.md.
pause
exit /b 1
