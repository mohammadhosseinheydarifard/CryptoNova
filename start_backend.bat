@echo off
setlocal
cd /d "%~dp0"
set "PYTHON_EXE="
if exist ".venv314\Scripts\python.exe" set "PYTHON_EXE=.venv314\Scripts\python.exe"
if not defined PYTHON_EXE if exist ".venv\Scripts\python.exe" set "PYTHON_EXE=.venv\Scripts\python.exe"

if not defined PYTHON_EXE (
  echo Python virtual environment not found. Creating .venv314 ...
  where py >nul 2>&1
  if not errorlevel 1 (
    py -m venv .venv314
  ) else (
    python -m venv .venv314
  )
  if exist ".venv314\Scripts\python.exe" set "PYTHON_EXE=.venv314\Scripts\python.exe"
)

if not defined PYTHON_EXE (
  echo Could not create Python virtual environment.
  echo Install Python 3, then create .venv314 and install requirements.txt first.
  pause
  exit /b 1
)

"%PYTHON_EXE%" -m pip install --upgrade pip
if errorlevel 1 (
  echo Pip upgrade failed.
  pause
  exit /b 1
)

"%PYTHON_EXE%" -m pip install -r requirements.txt
if errorlevel 1 (
  echo Backend dependency installation failed.
  pause
  exit /b 1
)

"%PYTHON_EXE%" manage.py migrate
if errorlevel 1 (
  echo Database migration failed. Review the error above.
  pause
  exit /b 1
)
"%PYTHON_EXE%" manage.py runserver
pause
