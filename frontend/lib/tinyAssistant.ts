// Ultra-light assistant. NOT an LLM. No model weights. No external provider.
// Same tiny-keyword-faq model, expanded with a broad CryptoNova knowledge base.
// It answers greetings + all site-related questions covered by FAQ; not arbitrary open-domain.

export type TinyQA = { q: string; a: string; keywords: string[] };

const faq: TinyQA[] = [
  // ---- Greeting / identity ----
  {
    q: "Hello / Hi / Salam",
    a: "سلام! من دستیار فوق‌سبک CryptoNova هستم. چطور کمک کنم؟ Hello! I'm CryptoNova's ultra-light assistant. How can I help?",
    keywords: ["hello", "hi", "hey", "salam", "salaam", "سلام", "درود", "سلام علیکم", "hi there", "hello there"],
  },
  {
    q: "What are you / are you AI?",
    a: "I'm a tiny keyword FAQ assistant, not an LLM. / من دستیار کلیدواژه‌ای سبک هستم، نه LLM.",
    keywords: ["who are you", "what are you", "are you ai", "are you model", "identity", "who made you", "تو چی هستی", "هوش مصنوعی"],
  },
  {
    q: "What is CryptoNova?",
    a: "Bilingual EN/FA crypto learning + simulated-trading platform. Live CoinGecko data; virtual USDT; no real orders. / پلتفرم آموزشی ارز دیجیتال فارسی/انگلیسی با معامله آزمایشی مجازی؛ داده زنده CoinGecko؛ بدون سفارش واقعی.",
    keywords: ["cryptonova", "what is", "site", "platform", "کریپتونوا", "سایت"],
  },
  {
    q: "What can you answer?",
    a: "Greetings + CryptoNova FAQ: language, navigation, market, CoinGecko, OHLC, indicators, analysis, demo trading, orders, wallet, account, admin, CSRF, API, run, debug, env, DB, scoring, assistant. Not arbitrary. / سوالات سایت.",
    keywords: ["what can you", "help", "question", "faq", "چه کار", "سوال", "کمک", "scope"],
  },

  // ---- Language / RTL ----
  {
    q: "How do I switch language / Persian?",
    a: "Top-bar language button toggles en/fa. Persian sets RTL + dir=rtl + lang=fa; English LTR. Saved in localStorage `cryptonova_language` + cookie. / دکمه زبان.",
    keywords: ["language", "persian", "farsi", "english", "rtl", "ltr", "زبان", "فارسی", "انگلیسی", "dir"],
  },
  {
    q: "Persian only half translated?",
    a: "Fixed: all user-facing strings use t(key); dictionary has en+fa; Shell + pages. If you see a raw key, key missing. / مشکل نیمه‌فارسی رفع شد.",
    keywords: ["half", "not translated", "translation", "untranslated", "t key", "dictionary", "ترجمه", "نیمه"],
  },

  // ---- Navigation ----
  {
    q: "Pages / navigation",
    a: "`/` Dashboard, `/market`, `/analysis`, `/trade`, `/wallet`, `/learn`, `/notifications`, `/account`, `/login`, `/register`, `/market/[coinId]`. / صفحات.",
    keywords: ["navigation", "menu", "page", "route", "dashboard", "home", "صفحات", "منو"],
  },
  {
    q: "Analysis page",
    a: "`/analysis` redirects to `/market/bitcoin`. Real OHLC + indicators. No fake sample. / تحلیل به /market/bitcoin.",
    keywords: ["analysis", "تحلیل", "sample chart", "not live"],
  },
  {
    q: "Academy / learn",
    a: "`/learn` courses removed. Scores your demo trades: risk tolerance % + analysis level %. Needs login + trades. / آکادمی امتیازدهی.",
    keywords: ["academy", "learn", "course", "آکادمی", "دوره", "learning"],
  },
  {
    q: "Notifications",
    a: "`/notifications` currently local temporary page state; no backend notification API. / اعلان‌ها موقت.",
    keywords: ["notifications", "اعلان", "mark all read", "unread"],
  },

  // ---- Market data ----
  {
    q: "Market data source?",
    a: "CoinGecko. `GET /api/market/coins/`, `/api/market/coins/{id}/`, `/chart/`, `/ohlc/`, `/api/market/status/`. Prices informational, not advice. / اطلاعات بازار از CoinGecko.",
    keywords: ["market", "coingecko", "price", "coins", "ohlc", "chart", "بازار", "قیمت", "نمودار", "market data"],
  },
  {
    q: "Market list fields",
    a: "`id`, `symbol`, `name`, `image`, `current_price`, `market_cap`, `market_cap_rank`, `total_volume`, `price_change_percentage_24h`, sparkline. / فیلدها.",
    keywords: ["fields", "market cap", "volume", "rank", "sparkline", "change 24h", "gainers", "losers"],
  },
  {
    q: "Coin detail",
    a: "`/market/[coinId]`: `market_data.current_price.usd`, `market_cap`, `total_volume`, `high_24h`, `low_24h`, `circulating_supply`, `total_supply`, `max_supply`, `price_change_percentage_24h`. / جزئیات ارز.",
    keywords: ["coin detail", "supply", "circulating", "max supply", "high 24h", "low 24h", "market cap"],
  },
  {
    q: "Market API errors",
    a: "502 = CoinGecko failed; 400 = unsupported range; 404/502 detail; rate limits. `/api/django/market/...`. / خطای بازار.",
    keywords: ["502", "429", "rate limit", "coingecko error", "market error", "unable retrieve"],
  },
  {
    q: "CoinGecko API key",
    a: "Optional `COINGECKO_API_KEY` backend env. Header `x-cg-demo-api-key`. Never frontend. / کلید اختیاری.",
    keywords: ["coingecko api key", "x-cg-demo-api-key", "api key", "demo key"],
  },

  // ---- OHLC + indicators + analysis ----
  {
    q: "OHLC / candles",
    a: "`GET /api/market/coins/{id}/ohlc/?days=1|7|14|30|90|180|365`. Rows `[time,open,high,low,close]`. Chart only OHLC. / کندل‌ها.",
    keywords: ["ohlc", "candle", "candlestick", "open high low close", "days", "کندل"],
  },
  {
    q: "Indicators",
    a: "SMA20, EMA20, RSI14, MACD12/26/9, Bollinger20/2, Stochastic14, ATR14. Calculated client-side. / اندیکاتورها.",
    keywords: ["indicator", "rsi", "macd", "sma", "ema", "bollinger", "stochastic", "atr", "moving average", "اندیکاتور"],
  },
  {
    q: "RSI / MACD / Bollinger formulas",
    a: "RSI=100-100/(1+gains/losses); MACD=EMA12-EMA26 + signal9; Bollinger=SMA20±2σ. Sample readings. / فرمول‌ها.",
    keywords: ["rsi formula", "macd formula", "bollinger formula", "gains losses"],
  },
  {
    q: "Real analysis vs sample?",
    a: "`/analysis` no sample; `/market/[coinId]` uses live CoinGecko OHLC. Not financial advice. / تحلیل واقعی.",
    keywords: ["sample", "illustrative", "not live", "financial advice", "not calculated signal"],
  },

  // ---- Demo trading ----
  {
    q: "Is trading real?",
    a: "Simulated. Virtual USDT. No real orders/exchanges/funds. / معامله آزمایشی؛ وجه واقعی نیست.",
    keywords: ["real", "simulated", "demo", "usdt", "wallet", "funds", "آزمایشی", "مجازی", "واقعی", "کیف پول", "no real"],
  },
  {
    q: "Why is trading locked / Authentication required?",
    a: "Demo trading requires sign-in. `/api/trading/` 401 `Authentication required.`. Register/login. `/trading/create/` also login. / نیاز به ورود.",
    keywords: ["authentication required", "trading", "login", "sign in", "401", "demo", "معامله", "ورود", "ثبت نام"],
  },
  {
    q: "How to place order",
    a: "`/trade`, sign in, choose asset, Buy/Sell, quantity >0, current price >0. `POST /api/trading/create/` `{coin_id,symbol,side,quantity}` + CSRF. / ثبت سفارش.",
    keywords: ["place order", "buy", "sell", "quantity", "order", "خرید", "فروش", "سفارش", "trading/create"],
  },
  {
    q: "Buy vs Sell in this app",
    a: "BUY spends USDT, lowers balance. SELL opens a demo short, credits proceeds. Close reverses. Not real spot/futures. / خرید/فروش.",
    keywords: ["buy", "sell", "short", "side", "long", "open short", "خرید", "فروش", "شورت"],
  },
  {
    q: "Close trade",
    a: "`POST /api/trading/close/{id}/` + CSRF. Only open + own. Sets exit, profit_loss, closed. BUY adds proceeds; SELL costs. / بستن معامله.",
    keywords: ["close trade", "profit loss", "p/l", "close", "بستن", "profit_loss"],
  },
  {
    q: "Trading API",
    a: "`GET /api/trading/`, `POST /api/trading/create/`, `POST /api/trading/close/{trade_id}/`. `balance`, `currency`, `trades`. / API معامله.",
    keywords: ["trading api", "trading/", "trading/create", "trading/close", "balance", "trades"],
  },
  {
    q: "Trade record fields",
    a: "`id`,`coin_id`,`symbol`,`side`,`quantity`,`entry_price`,`exit_price`,`profit_loss`,`status`,`opened_at`,`closed_at`. / فیلدها.",
    keywords: ["trade fields", "opened_at", "closed_at", "entry_price", "exit_price", "status open closed"],
  },
  {
    q: "Insufficient demo balance",
    a: "BUY requires balance >= quantity*price. SELL short close requires balance >= cost. Quantity limits. / موجودی کافی.",
    keywords: ["insufficient demo balance", "insufficient balance", "quantity limit", "موجودی", "limit"],
  },
  {
    q: "Current price unavailable",
    a: "If `/market/coins/` fails or price<=0, order disabled. Check Django + CoinGecko + `/api/django/market/coins/`. / قیمت در دسترس نیست.",
    keywords: ["price unavailable", "current price", "unavailable", "قیمت", "order disabled"],
  },

  // ---- Wallet ----
  {
    q: "Wallet / demo funds",
    a: "Simulated USDT. `GET /api/wallet/`, `GET /api/wallet/transactions/`, `POST /api/wallet/transactions/create/`. `deposit`/`withdrawal`, amount>0, limit, insufficient. / کیف پول مجازی.",
    keywords: ["wallet", "deposit", "withdrawal", "add demo funds", "کیف پول", "واریز", "برداشت", "usdt"],
  },
  {
    q: "Wallet API shape",
    a: "`GET /wallet/` returns `wallet.balance`, `currency`, `transactions`. `GET /wallet/transactions/`. POST returns `wallet`,`transaction`. / شکل پاسخ.",
    keywords: ["wallet shape", "transactions", "currency", "balance"],
  },
  {
    q: "No real payment gateway",
    a: "No real payment. Virtual transactions only. / درگاه واقعی نیست.",
    keywords: ["payment gateway", "real payment", "money", "funds", "deposit withdrawal"],
  },

  // ---- Academy scoring ----
  {
    q: "Risk tolerance score",
    a: "0-100. From stake%, short ratio, concentration, drawdown. `0.45 avgStake +0.20 short+0.20 (100-conc)+0.15 (100-drawdown*100)`. / سطح تحمل ریسک.",
    keywords: ["risk tolerance", "risk level", "risk score", "ریسک", "تحمل ریسک", "stake", "short ratio", "concentration", "drawdown"],
  },
  {
    q: "Analysis level score",
    a: "0-100. `0.25 winRate +0.20 min(PF,3)/3*100 +0.15 consistency +0.15 diversification +0.10 holding +0.15 sampleSize`, *0.85 if insufficient. / سطح تحلیل.",
    keywords: ["analysis level", "trading skill", "score", "win rate", "profit factor", "consistency", "sample size", "insufficient", "امتیاز", "سطح تحلیل"],
  },
  {
    q: "Scoring data requirements",
    a: "Signed in `/api/trading/`. `total>=5`, `closed>=3`, else insufficient. `trades` + `balance`. Demo not real. / نیازمندی امتیاز.",
    keywords: ["insufficient data", "total", "closed", "not enough trades", "scoring", "academy score"],
  },

  // ---- Accounts ----
  {
    q: "Register / login",
    a: "`/register`, `/login`. `POST /api/accounts/register/`, `/login/`, `/logout/`. Session auth + CSRF. Register creates Wallet. / ثبت‌نام و ورود.",
    keywords: ["register", "login", "sign in", "sign out", "logout", "session", "ثبت نام", "ورود", "خروج"],
  },
  {
    q: "Account profile",
    a: "`/account`. `GET /api/accounts/me/`. `POST /api/accounts/profile/` `{name}`. Email read-only. `setLanguage`. / حساب کاربری.",
    keywords: ["account", "profile", "name", "email", "display name", "accounts/me", "accounts/profile", "حساب", "پروفایل"],
  },
  {
    q: "CSRF",
    a: "POST/PUT/PATCH/DELETE need CSRF. `GET /api/accounts/csrf/` -> `X-CSRFToken`. `credentials:include`. Session cookie. / CSRF.",
    keywords: ["csrf", "x-csrftoken", "403", "credentials", "session", "CSRF verification"],
  },
  {
    q: "Password recovery",
    a: "Not implemented. Frontend `Forgot password?` only message. Reset with `manage.py changepassword`. / بازیابی رمز نیست.",
    keywords: ["forgot password", "password recovery", "reset password", "changepassword", "رمز فراموش"],
  },

  // ---- Admin ----
  {
    q: "Admin / superuser",
    a: "No admin by default. `manage.py createsuperuser`. `http://127.0.0.1:8000/admin/`. `is_staff`+`is_superuser`. Registered users aren't admin. / ادمین.",
    keywords: ["admin", "superuser", "staff", "admin panel", "ادمین", "createsuperuser", "/admin/"],
  },
  {
    q: "Admin email @ error",
    a: "`admin-cryptonova` is username, not email. `Email address:` blank OR `admin-cryptonova@example.com`. / خطای @.",
    keywords: ["email", "@", "admin-cryptonova", "علامت", "email validation", "no @"],
  },
  {
    q: "Reset admin password / username",
    a: "`manage.py shell -c ...values_list('username','email','is_superuser','is_staff')`. `manage.py changepassword <username>`. Passwords hashed, not readable. / ریست ادمین.",
    keywords: ["forgot admin", "admin password", "username forgotten", "changepassword", "ادمین رمز"],
  },
  {
    q: "Fresh admin/db",
    a: "Stop backend. delete `backend/db.sqlite3`. `manage.py migrate`. `manage.py createsuperuser`. / دیتابیس تازه.",
    keywords: ["fresh db", "delete sqlite", "migrate", "database", "db.sqlite3"],
  },

  // ---- API proxy / errors ----
  {
    q: "API proxy",
    a: "`frontend/app/api/django/[...path]/route.ts`. `/api/django/X` -> `http://127.0.0.1:8000/api/X`. It was fixed from `...path`. / پروکسی API.",
    keywords: ["api proxy", "[...path]", "...path", "api/django", "404 proxy", "next proxy"],
  },
  {
    q: "Checks",
    a: "Django `/api/`, `/api/accounts/csrf/`, `/api/market/coins/`. Next `/api/django/market/coins/`. 502 means Django not reachable; 404 route; 401 auth. / تست اتصال.",
    keywords: ["checks", "connection", "502", "503", "504", "cannot connect", "non-json", "api"],
  },
  {
    q: "`/health` 404",
    a: "No `/health` route. Harness health-check. Not app bug. / health نیست.",
    keywords: ["health", "404", "health-check"],
  },
  {
    q: "Assistant API",
    a: "`POST /api/assistant {question}` -> `{success,answer,matched,score,mode:'tiny-keyword-faq'}`. `GET /api/assistant`. NOT LLM. / دستیار.",
    keywords: ["assistant", "api assistant", "tiny-keyword-faq", "chat", "model", "llm"],
  },

  // ---- Running / debugging ----
  {
    q: "How to run",
    a: "`start_all.bat`. Backend `.venv314 python manage.py runserver`; frontend `npm.cmd run dev`. `localhost:3000`, `127.0.0.1:8000`. / اجرا.",
    keywords: ["run", "start", "start_all", "dev", "اجرا"],
  },
  {
    q: "Backend venv / corsheaders",
    a: "Use `.venv314`, not `py`. `python -m venv .venv314`; `pip install -r requirements.txt`. `django-cors-headers`. `manage.py runserver`. / محیط مجازی.",
    keywords: ["venv", "venv314", "py", "corsheaders", "No module named", "python315", "pip install"],
  },
  {
    q: "manage.py location",
    a: "`manage.py` project ROOT. `backend/` has no manage.py. `cd root`; `.\.venv314\Scripts\python.exe manage.py`. `manage.py` adds `backend/`. / محل manage.py.",
    keywords: ["manage.py", "no such file", "cd backend", "root"],
  },
  {
    q: "Frontend package.json location",
    a: "`package.json` in `frontend/`, not root. `cd frontend`. Use `npm.cmd`. `npm.cmd install`, `npm.cmd run dev`, `npm.cmd run build`, `npm.cmd run lint`. / npm.",
    keywords: ["package.json", "npm", "npm.cmd", "npm.ps1", "ENOENT", "execution policy", "frontend"],
  },
  {
    q: "migrate / check",
    a: "`manage.py check`. `manage.py migrate`. SQLite `backend/db.sqlite3`. migrations wallet/trading. / migration.",
    keywords: ["migrate", "check", "migration", "sqlite"],
  },
  {
    q: "env",
    a: "`backend/.env.example`. `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `FRONTEND_URL`, `COINGECKO_API_KEY`. os.getenv. Not commit `.env`. `DJANGO_DEBUG=True` not production. / env.",
    keywords: ["env", ".env", "DJANGO_SECRET_KEY", "DJANGO_DEBUG", "DJANGO_ALLOWED_HOSTS", "FRONTEND_URL", "secret"],
  },
  {
    q: "Windows PowerShell",
    a: "`npm.cmd`. `py -m venv`. no `&&` (use `;`). `cd`. `robocopy`. `Compress-Archive`. `npm.ps1` policy. / Windows.",
    keywords: ["windows", "powershell", "&&", "npm.ps1", "execution policy"],
  },

  // ---- Non-AI ----
  {
    q: "Is there an AI model?",
    a: "No real LLM. Ultra-light `tiny-keyword-faq`, expanded. No weights/provider. Not good open-domain. / نه LLM.",
    keywords: ["ai", "model", "llm", "artificial intelligence", "هوش مصنوعی", "مدل", "500mb", "gguf"],
  },
];

const GREETINGS = new Set([
  "hi", "hello", "hey", "salam", "salaam", "سلام", "درود", "hi there", "hello there", "سلام علیکم", "سلام دوست", "خوبی", "howdy",
]);

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u200c\u200f\u200e]/g, " ")
    .replace(/\u064A/g, "\u06CC")
    .replace(/\u0643/g, "\u06A9")
    .trim();
}

function tokenize(text: string) {
  return normalize(text)
    .replace(/[^\p{L}\p{N}@]+/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function scoreItem(item: TinyQA, qTokens: string[], normalizedQuestion: string) {
  const hay = tokenize(item.q + " " + item.a + " " + item.keywords.join(" "));
  const keywords = item.keywords.map((k) => normalize(k));
  let score = 0;

  for (const k of keywords) {
    if (k.length >= 2 && normalizedQuestion.includes(k)) score += 1.5;
  }
  if (normalize(item.q).length >= 2 && normalizedQuestion.includes(normalize(item.q))) score += 1;

  for (const token of qTokens) {
    if (hay.includes(token)) score += 1;
    if (hay.some((h) => h.includes(token) || token.includes(h))) score += 0.25;
    if (keywords.some((k) => k.includes(token) || token.includes(k))) score += 0.5;
  }

  return score;
}

function isGreeting(question: string, qTokens: string[]) {
  const n = normalize(question);
  if (GREETINGS.has(n)) return true;
  if (qTokens.length <= 2 && qTokens.some((t) => GREETINGS.has(t))) return true;
  return false;
}

export function answerQuestion(question: string): { answer: string; matched: boolean; score: number } {
  const normalizedQuestion = normalize(question);
  const qTokens = tokenize(question);

  if (!qTokens.length) {
    return { answer: "Please ask a question. / لطفاً سوال بپرسید.", matched: false, score: 0 };
  }

  if (isGreeting(question, qTokens)) {
    return { answer: faq[0].a, matched: true, score: 10 };
  }

  let best: TinyQA | null = null;
  let bestScore = 0;

  for (const item of faq) {
    const score = scoreItem(item, qTokens, normalizedQuestion);
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  if (!best || bestScore < 0.5) {
    return {
      answer:
        "من نمی‌دانم. این دستیار فوق‌سبک فقط سلام + سوالات رایج CryptoNova را پاسخ می‌دهد (زبان، ناوبری، بازار، CoinGecko، OHLC، اندیکاتور، تحلیل، معامله، سفارش، کیف پول، حساب، ادمین، CSRF، API، اجرا، دیباگ، env، DB، امتیاز، دستیار)؛ نه سوالات باز. / Not arbitrary questions.",
      matched: false,
      score: bestScore,
    };
  }

  return { answer: best.a, matched: true, score: Math.round(bestScore * 100) / 100 };
}
