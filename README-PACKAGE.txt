CryptoNova - full source package

This package contains the Django backend and Next.js frontend source code, including
initial database migrations. It intentionally excludes virtual environments, node_modules,
Next.js build output, local .env secrets, SQLite databases, and generated caches.

Windows setup:
1. Create/activate a Python environment and install requirements.txt from the project root.
2. Run `python manage.py migrate` and `python manage.py runserver` from the project root.
3. In a second terminal, enter frontend/, run `npm.cmd install`, then `npm.cmd run dev`.
4. Copy backend/.env.example to backend/.env and add your own optional CoinGecko key.

The root-level manage.py automatically adds backend/ to Python's import path. No PowerShell
activation is required when invoking .venv314\Scripts\python.exe directly.
