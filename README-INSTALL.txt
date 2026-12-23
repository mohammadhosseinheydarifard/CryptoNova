CryptoNova - installation and repair package

Extract this ZIP into the existing project folder (the folder containing manage.py).
Allow files to be replaced when Windows asks. Do not delete your existing .venv314,
backend/.env, or frontend/node_modules folders.

BACKEND (PowerShell, from the project root):

  .\.venv314\Scripts\python.exe -m pip install -r requirements.txt
  .\.venv314\Scripts\python.exe manage.py migrate
  .\.venv314\Scripts\python.exe manage.py runserver

The commands call the virtual-environment interpreter directly, so PowerShell script
activation is not required. If your environment folder is named .venv, replace
.venv314 with .venv. Keep this terminal open.

FRONTEND (a second terminal):

  cd frontend
  npm.cmd install
  npm.cmd run dev

Open http://localhost:3000. Django runs at http://127.0.0.1:8000.

If market data does not load, first check http://127.0.0.1:8000/api/market/coins/
and then http://localhost:3000/api/django/market/coins/. Both should return JSON
with success=true and a data array. A CoinGecko demo API key can be added to
backend/.env as COINGECKO_API_KEY=...; do not put private keys in frontend files.
