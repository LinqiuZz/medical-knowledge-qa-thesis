@echo off
setlocal
cd /d "%~dp0"
set "PY=.venv\Scripts\python.exe"
if not exist "%PY%" (
  python -m venv .venv
  if not exist "%PY%" (
    echo Could not create .venv with "python". Install 64-bit Python 3.12 and put it on PATH,
    echo or create .venv with the full path to python.exe: ^<python.exe^> -m venv .venv
    goto failed
  )
)
"%PY%" -c "import pathlib,sys; from importlib.metadata import version; sys.exit(not all(version(k)==v for k,v in (s.split('==') for s in pathlib.Path('requirements.txt').read_text(encoding='utf-8').splitlines() if s.strip())))" 2>nul
if errorlevel 1 (
  "%PY%" -m pip install -r requirements.txt
  if errorlevel 1 goto failed
)
echo Open http://127.0.0.1:8791/ after startup. Press Ctrl+C to stop.
"%PY%" -m uvicorn app.main:app --host 127.0.0.1 --port 8791 --no-access-log
if not errorlevel 1 exit /b 0
:failed
echo Startup failed. Check Python 3.12 on PATH (or use its full path), dependencies and port 8791. See START_HERE.md.
pause
exit /b 1
