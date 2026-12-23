# CryptoNova

CryptoNova is a bilingual (English/Persian) cryptocurrency learning and simulated-trading platform. It uses live market information from CoinGecko; all wallet balances and trades inside the site are virtual.

## Technology

- Frontend: Next.js 15, React 19, TypeScript, Tailwind CSS 4
- Backend: Django 5.2, Django REST Framework, SQLite
- Market data: CoinGecko API

## Project layout

```text
CryptoNova/
├── manage.py                 # Django entry point (project root)
├── requirements.txt
├── backend/
│   ├── .env.example
│   ├── config/
│   ├── accounts/
│   ├── market/
│   ├── wallet/
│   │   └── migrations/
│   └── trading/
│       └── migrations/
└── frontend/
    ├── app/
    │   └── components/
    ├── lib/
    ├── package.json
    └── next.config.ts
```

## Windows installation

### 1. Backend

Open PowerShell or CMD in the folder containing `manage.py`.

If you already have `.venv314`, keep using it. You do not need to activate it:

```powershell
.\.venv314\Scripts\python.exe -m pip install --upgrade pip
.\.venv314\Scripts\python.exe -m pip install -r requirements.txt
```

If you need to create the environment and have the Python 3.14 launcher alias used on this machine:

```powershell
py -V:Astral/CPython3.14.7 -m venv .venv314
.\.venv314\Scripts\python.exe -m pip install --upgrade pip
.\.venv314\Scripts\python.exe -m pip install -r requirements.txt
```

Create the backend environment file once:

```powershell
Copy-Item backend\.env.example backend\.env
```

You may add your CoinGecko Demo API key to `backend/.env`. It is optional for basic operation, subject to CoinGecko rate limits. Never put private keys in frontend files.

Run the included database migrations and start Django from the project root:

```powershell
.\.venv314\Scripts\python.exe manage.py migrate
.\.venv314\Scripts\python.exe manage.py runserver
```

`manage.py` adds the `backend/` directory to Python's import path automatically. PowerShell script activation is not needed. Keep this terminal open.

### 2. Frontend

Open a second terminal:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open <http://localhost:3000>.

## Connection checks

With both servers running, these URLs should return JSON:

- Django: <http://127.0.0.1:8000/api/market/coins/>
- Next.js proxy: <http://localhost:3000/api/django/market/coins/>

The market response should contain `success: true` and a `data` array of coin records. The browser uses the same-origin Next.js proxy; it does not call Django directly.

## Main features

- Cryptocurrency market list and coin detail pages
- Market charts and technical indicators
- English and Persian interface with LTR/RTL layout
- Account registration and session login
- Virtual USDT wallet and transaction history
- Simulated buy/sell trading and trade history
- Learning and analysis sections

## API endpoints

- `GET /api/`
- `GET /api/accounts/csrf/`
- `POST /api/accounts/register/`
- `POST /api/accounts/login/`
- `POST /api/accounts/logout/`
- `GET /api/accounts/me/`
- `GET /api/market/coins/`
- `GET /api/market/coins/{coin_id}/`
- `GET /api/market/coins/{coin_id}/chart/?days=7`
- `GET /api/market/coins/{coin_id}/ohlc/?days=7`
- `GET /api/market/status/`
- `GET /api/wallet/`
- `GET /api/wallet/transactions/`
- `POST /api/wallet/transactions/create/`
- `GET /api/trading/`
- `POST /api/trading/create/`
- `POST /api/trading/close/{trade_id}/`

## Important

- Trading is simulated. No real exchange orders are submitted.
- Deposits and withdrawals are virtual transactions only.
- CoinGecko availability and rate limits depend on its service and API plan.
- The included SQLite database is intentionally not shipped; `migrate` creates it locally.
- Do not deploy with `DJANGO_DEBUG=True`. Configure a strong secret, allowed hosts, HTTPS, secure cookies, backups and a production database before deployment.

### Quick start after setup

After dependencies are installed and `backend/.env` is configured, you can double-click
`start_all.bat` in the project root. It opens separate terminals for Django and Next.js.
`start_backend.bat` applies database migrations before starting Django. `start_frontend.bat`
installs frontend dependencies if `node_modules/` is missing, then starts Next.js.
