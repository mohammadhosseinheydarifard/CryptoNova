"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Language = "en" | "fa";
type Dictionary = Record<string, { en: string; fa: string }>;

type LanguageContextValue = {
  language: Language;
  direction: "ltr" | "rtl";
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
};

const dictionary: Dictionary = {
  dashboard: { en: "Dashboard", fa: "داشبورد" },
  market: { en: "Market", fa: "بازار" },
  analysis: { en: "Analysis", fa: "تحلیل" },
  demoTrading: { en: "Demo Trading", fa: "معاملات آزمایشی" },
  wallet: { en: "Wallet", fa: "کیف پول" },
  academy: { en: "Academy", fa: "آکادمی" },
  notifications: { en: "Notifications", fa: "اعلان‌ها" },
  workspace: { en: "Workspace", fa: "فضای کاری" },
  demoEnvironment: { en: "Demo Environment", fa: "محیط آزمایشی" },
  demoDescription: {
    en: "Practice with simulated funds. No real assets are exchanged.",
    fa: "با موجودی مجازی تمرین کنید؛ هیچ دارایی واقعی معامله نمی‌شود.",
  },
  startPracticing: { en: "Start practicing", fa: "شروع تمرین" },
  myAccount: { en: "My Account", fa: "حساب کاربری من" },
  profilePreferences: { en: "Profile & preferences", fa: "پروفایل و تنظیمات" },
  exploreMarket: { en: "Explore Market", fa: "مشاهده بازار" },
  account: { en: "Account", fa: "حساب کاربری" },
  signIn: { en: "Sign In", fa: "ورود" },
  exploreEcosystem: {
    en: "Explore the CryptoNova ecosystem",
    fa: "اکوسیستم کریپتونوا را کاوش کنید",
  },
  footer: {
    en: "Learn, analyze and practice responsibly.",
    fa: "یاد بگیرید، تحلیل کنید و مسئولانه تمرین کنید.",
  },
  backToMarket: { en: "Back to Market", fa: "بازگشت به بازار" },
  priceChart: { en: "Price Chart", fa: "نمودار قیمت" },
  indicators: { en: "Indicators", fa: "اندیکاتورها" },
  drawingTools: { en: "Drawing tools", fa: "ابزارهای ترسیم" },
  supplyInformation: { en: "Supply Information", fa: "اطلاعات عرضه" },
  practiceTrading: { en: "Practice Trading", fa: "تمرین معامله" },
  marketCap: { en: "Market Cap", fa: "ارزش بازار" },
  volume24h: { en: "24h Volume", fa: "حجم معاملات ۲۴ ساعته" },
  high24h: { en: "24h High", fa: "بیشترین قیمت ۲۴ ساعته" },
  low24h: { en: "24h Low", fa: "کمترین قیمت ۲۴ ساعته" },
  circulatingSupply: { en: "Circulating Supply", fa: "عرضه در گردش" },
  totalSupply: { en: "Total Supply", fa: "کل عرضه" },
  maxSupply: { en: "Max Supply", fa: "حداکثر عرضه" },
  notAvailable: { en: "Not available", fa: "نامشخص" },
  loadingAsset: { en: "Loading asset information...", fa: "در حال دریافت اطلاعات ارز..." },
  marketOverview: { en: "Market Overview", fa: "نمای کلی بازار" },
  allAssets: { en: "All Assets", fa: "همه ارزها" },
  gainers: { en: "Gainers", fa: "صعودی‌ها" },
  losers: { en: "Losers", fa: "نزولی‌ها" },
  watchlist: { en: "Watchlist", fa: "فهرست پیگیری" },
  asset: { en: "Asset", fa: "ارز" },
  price: { en: "Price", fa: "قیمت" },
  change24h: { en: "24h Change", fa: "تغییرات ۲۴ ساعته" },
  searchAssets: { en: "Search name or symbol...", fa: "جست‌وجوی نام یا نماد..." },
  selectedTool: { en: "Selected tool", fa: "ابزار انتخاب‌شده" },
  openDemoTrading: { en: "Open Demo Trading", fa: "ورود به معاملات آزمایشی" },
  marketDisclaimer: {
    en: "Market data provided by CoinGecko. CryptoNova is an educational platform, not financial advice.",
    fa: "داده‌های بازار از CoinGecko دریافت می‌شوند. کریپتونوا یک پلتفرم آموزشی است و توصیه مالی ارائه نمی‌کند.",
  },
  assetDetails: { en: "Asset Details", fa: "جزئیات ارز" },
  rank: { en: "Rank", fa: "رتبه" },
  cryptoOverview: { en: "Cryptocurrency market overview", fa: "نمای کلی وضعیت ارز دیجیتال" },
  chartHistory: { en: "Live historical OHLC candles · CoinGecko", fa: "کندل‌های تاریخی واقعی · دریافت‌شده از CoinGecko" },
  chartLoading: { en: "Loading historical candles...", fa: "در حال دریافت کندل‌های تاریخی..." },
  chartUnavailable: { en: "Historical candles are temporarily unavailable.", fa: "در حال حاضر دریافت کندل‌های تاریخی ممکن نیست." },
  noChartData: { en: "No candle data is available for this range.", fa: "برای این بازه داده کندلی موجود نیست." },
  selectedRange: { en: "Selected range", fa: "بازه انتخاب‌شده" },
  movingAverage: { en: "Moving Average (SMA / EMA)", fa: "میانگین متحرک (SMA / EMA)" },
  rsi: { en: "RSI", fa: "شاخص قدرت نسبی (RSI)" },
  macd: { en: "MACD", fa: "مکدی (MACD)" },
  bollinger: { en: "Bollinger Bands", fa: "باندهای بولینگر" },
  stochastic: { en: "Stochastic", fa: "استوکاستیک" },
  atr: { en: "ATR", fa: "میانگین دامنه واقعی (ATR)" },
  indicatorHelp: { en: "Select indicators to display their calculations on the chart and in the readings below.", fa: "اندیکاتورها را انتخاب کنید تا محاسبات آن‌ها روی نمودار و در مقادیر پایین نمایش داده شود." },
  indicatorReadings: { en: "Indicator readings", fa: "مقادیر اندیکاتورها" },
  open: { en: "Open", fa: "بازشدن" },
  high: { en: "High", fa: "بیشترین" },
  low: { en: "Low", fa: "کمترین" },
  close: { en: "Close", fa: "بسته‌شدن" },
  practiceCopy: { en: "Practice buying and selling", fa: "خرید و فروش آزمایشی" },
  practiceDescription: { en: "Practice buying and selling {coin} using simulated funds. No real cryptocurrency is exchanged.", fa: "خرید و فروش {coin} را با موجودی مجازی تمرین کنید. هیچ ارز دیجیتال واقعی مبادله نمی‌شود." },
  candlesOnly: { en: "Candlestick chart", fa: "نمودار کندل‌استیک" },
  noIndicatorData: { en: "Not enough historical data", fa: "داده تاریخی کافی نیست" },
  cryptoMarket: { en: "Crypto Market", fa: "بازار رمزارزها" },
  marketDescription: { en: "Explore cryptocurrency prices, market caps and trading volume.", fa: "قیمت، ارزش بازار و حجم معاملات رمزارزها را بررسی کنید." },
  refresh: { en: "Refresh", fa: "به‌روزرسانی" },
  trackedAssets: { en: "Tracked Assets", fa: "ارزهای تحت پوشش" },
  marketGainers: { en: "Market Gainers", fa: "ارزهای صعودی" },
  marketLosers: { en: "Market Losers", fa: "ارزهای نزولی" },
  lastUpdated: { en: "Last updated", fa: "آخرین به‌روزرسانی" },
  waitingMarket: { en: "Waiting for market data", fa: "در انتظار دریافت اطلاعات بازار" },
  searchNameSymbol: { en: "Search name or symbol...", fa: "جست‌وجوی نام یا نماد..." },
  volume24: { en: "Volume (24h)", fa: "حجم (۲۴ ساعت)" },
  tryAgain: { en: "Try again", fa: "تلاش دوباره" },
  loadingMarket: { en: "Loading live market data...", fa: "در حال دریافت زنده اطلاعات بازار..." },
  noAssetsMatch: { en: "No assets match your search.", fa: "ارزی با جست‌وجوی شما مطابقت ندارد." },
  marketSource: { en: "Market data is provided by CoinGecko. Prices are informational and may be delayed.", fa: "اطلاعات بازار از CoinGecko دریافت می‌شود. قیمت‌ها صرفاً جهت اطلاع هستند و ممکن است با تأخیر همراه باشند." },
  addWatchlist: { en: "Add to watchlist", fa: "افزودن به فهرست پیگیری" },
  removeWatchlist: { en: "Remove from watchlist", fa: "حذف از فهرست پیگیری" },

  // ---- Global / shell ----
  loading: { en: "Loading...", fa: "در حال بارگذاری..." },
  retry: { en: "Retry", fa: "تلاش دوباره" },
  digitalAssetPlatform: { en: "Digital Asset Platform", fa: "پلتفرم دارایی دیجیتال" },
  closeNavigation: { en: "Close navigation", fa: "بستن منوی ناوبری" },
  closeMenu: { en: "Close menu", fa: "بستن منو" },
  openNavigation: { en: "Open navigation", fa: "باز کردن منوی ناوبری" },
  switchToPersian: { en: "Switch to Persian", fa: "رفتن به فارسی" },
  switchToEnglish: { en: "Switch to English", fa: "رفتن به انگلیسی" },

  // ---- Home / dashboard ----
  heroTag: { en: "CRYPTONOVA ECOSYSTEM", fa: "اکوسیستم کریپتونوا" },
  heroTitleLine1: { en: "Explore the market.", fa: "بازار را کاوش کنید." },
  heroTitleLine2: { en: "Master your strategy.", fa: "بر استراتژی خود مسلط شوید." },
  heroDescription: {
    en: "Discover digital assets, learn technical analysis and practice trading in a simulated environment built for learning.",
    fa: "دارایی‌های دیجیتال را کشف کنید، تحلیل تکنیکال بیاموزید و در محیطی شبیه‌سازی‌شده برای یادگیری معامله تمرین کنید.",
  },
  startLearning: { en: "Start Learning", fa: "شروع یادگیری" },
  learningPaths: { en: "Learning Paths", fa: "مسیرهای یادگیری" },
  tradingMode: { en: "Trading Mode", fa: "حالت معامله" },
  demo: { en: "Demo", fa: "آزمایشی" },
  topMarketAssets: { en: "Top Market Assets", fa: "برترین دارایی‌های بازار" },
  liveMarketInfo: { en: "Live market information from CoinGecko", fa: "اطلاعات زنده بازار از CoinGecko" },
  couldNotLoadMarket: { en: "Could not load market data.", fa: "بارگذاری اطلاعات بازار ممکن نشد." },
  marketApiNoCoinList: { en: "The market API response does not contain a coin list.", fa: "پاسخ API بازار شامل فهرست ارز نیست." },
  viewAllAssets: { en: "View All Assets", fa: "مشاهده همه ارزها" },
  noGainers: { en: "No gainers available.", fa: "ارز صعودی‌ای در دسترس نیست." },
  cryptoNovaAcademy: { en: "CryptoNova Academy", fa: "آکادمی کریپتونوا" },
  academyDescription: {
    en: "Learn blockchain fundamentals, chart reading and risk management.",
    fa: "مبانی بلاک‌چین، خواندن نمودار و مدیریت ریسک را بیاموزید.",
  },
  exploreLessons: { en: "Explore lessons", fa: "مشاهده درس‌ها" },
  practiceTradingDescription: {
    en: "Test your trading ideas with a simulated wallet and demo positions.",
    fa: "ایده‌های معاملاتی خود را با کیف پول مجازی و پوزیشن‌های آزمایشی آزمایش کنید.",
  },
  homeDisclaimer: {
    en: "CryptoNova is an educational platform. Market data is informational and not financial advice.",
    fa: "کریپتونوا یک پلتفرم آموزشی است. اطلاعات بازار صرفاً جهت اطلاع است و توصیه مالی نیست.",
  },

  // ---- Analysis (technical analysis workspace) ----
  professionalWorkspace: { en: "Professional workspace", fa: "فضای کاری حرفه‌ای" },
  technicalAnalysis: { en: "Technical Analysis", fa: "تحلیل تکنیکال" },
  analysisDescription: {
    en: "Study price movements, explore technical indicators and practice reading market charts in your analysis workspace.",
    fa: "حرکات قیمت را بررسی کنید، اندیکاتورهای تکنیکال را کاوش کنید و در فضای کاری تحلیل، خواندن نمودارهای بازار را تمرین کنید.",
  },
  selectedAsset: { en: "Selected Asset", fa: "ارز انتخاب‌شده" },
  samplePrice: { en: "Sample Price", fa: "قیمت نمونه" },
  illustrativeValue: { en: "Illustrative value", fa: "مقدار نمایشی" },
  sample24hChange: { en: "Sample 24h Change", fa: "تغییرات ۲۴ ساعته نمونه" },
  notLiveMarketData: { en: "Not live market data", fa: "داده زنده بازار نیست" },
  lineChart: { en: "Line chart", fa: "نمودار خطی" },
  toggleIndicators: { en: "Toggle indicators", fa: "نمایش/پنهان اندیکاتورها" },
  sampleChart: { en: "Sample chart", fa: "نمودار نمونه" },
  volume: { en: "Volume", fa: "حجم" },
  expand: { en: "Expand", fa: "بزرگ‌نمایی" },
  resetView: { en: "Reset view", fa: "بازنشانی نما" },
  noIndicatorsSelected: { en: "No indicators selected", fa: "اندیکاتوری انتخاب نشده" },
  activeIndicators: { en: "Active indicators", fa: "اندیکاتورهای فعال" },
  chooseTool: { en: "Choose a tool for your chart study.", fa: "ابزاری را برای مطالعه نمودار انتخاب کنید." },
  analysisSummary: { en: "Analysis Summary", fa: "خلاصه تحلیل" },
  trend: { en: "Trend", fa: "روند" },
  volatility: { en: "Volatility", fa: "نوسان" },
  positiveSample: { en: "Positive sample", fa: "نمونه مثبت" },
  upwardSample: { en: "Upward sample", fa: "نمونه صعودی" },
  moderateSample: { en: "Moderate sample", fa: "نمونه متوسط" },
  illustrativeDisclaimer: {
    en: "These are illustrative values, not calculated trading signals or financial advice.",
    fa: "این‌ها مقادیر نمایشی هستند، نه سیگنال‌های معاملاتی محاسبه‌شده و نه توصیه مالی.",
  },
  activeSuffix: { en: "active", fa: "فعال" },
  sampleOhlc: { en: "Sample", fa: "نمونه" },

  // ---- Demo trading ----
  demoTradingTitle: { en: "Demo Trading", fa: "معاملات آزمایشی" },
  demoTradingDescription: {
    en: "Practice trading with simulated funds and real market prices.",
    fa: "با موجودی مجازی و قیمت‌های واقعی بازار معامله تمرین کنید.",
  },
  demoBalance: { en: "Demo Balance", fa: "موجودی آزمایشی" },
  openTrades: { en: "Open Trades", fa: "معاملات باز" },
  activePositions: { en: "Active positions", fa: "پوزیشن‌های فعال" },
  totalTrades: { en: "Total Trades", fa: "کل معاملات" },
  savedInAccount: { en: "Saved in your account", fa: "در حساب شما ذخیره شده" },
  placeAnOrder: { en: "Place an Order", fa: "ثبت سفارش" },
  simulated: { en: "SIMULATED", fa: "شبیه‌سازی‌شده" },
  buy: { en: "Buy", fa: "خرید" },
  sell: { en: "Sell", fa: "فروش" },
  selectAsset: { en: "Select Asset", fa: "انتخاب ارز" },
  currentMarketPrice: { en: "Current Market Price", fa: "قیمت فعلی بازار" },
  unavailable: { en: "Unavailable", fa: "در دسترس نیست" },
  quantity: { en: "Quantity", fa: "مقدار" },
  estimatedOrderValue: { en: "Estimated Order Value", fa: "ارزش تخمینی سفارش" },
  processing: { en: "Processing...", fa: "در حال پردازش..." },
  enterValidQuantity: { en: "Enter a valid quantity.", fa: "مقدار معتبر وارد کنید." },
  priceUnavailable: { en: "The current price for this asset is unavailable.", fa: "قیمت فعلی این ارز در دسترس نیست." },
  couldNotLoadTrading: { en: "Could not load trading data.", fa: "بارگذاری اطلاعات معامله ممکن نشد." },
  authenticationRequired: { en: "Authentication required.", fa: "نیاز به ورود به حساب است." },
  tradingRequiresLogin: { en: "Demo trading requires you to sign in.", fa: "معاملات آزمایشی نیاز به ورود به حساب دارد." },
  orderOpened: { en: "order opened successfully.", fa: "سفارش با موفقیت باز شد." },
  couldNotPlaceOrder: { en: "Could not place your order.", fa: "ثبت سفارش ممکن نشد." },
  tradeClosed: { en: "Trade closed successfully.", fa: "معامله با موفقیت بسته شد." },
  couldNotCloseTrade: { en: "Could not close this trade.", fa: "بستن این معامله ممکن نشد." },
  demoTradingRules: { en: "Demo Trading Rules", fa: "قوانین معاملات آزمایشی" },
  ruleOrdersUsePrices: { en: "Orders use current CoinGecko spot prices.", fa: "سفارش‌ها از قیمت لحظه‌ای CoinGecko استفاده می‌کنند." },
  ruleNoRealTrade: { en: "No real cryptocurrency is purchased or sold.", fa: "هیچ ارز دیجیتال واقعی خریداری یا فروخته نمی‌شود." },
  ruleTradesStored: { en: "Trade records are stored in your account.", fa: "سوابق معاملات در حساب شما ذخیره می‌شود." },
  rulePricesChange: { en: "Market prices can change between requests.", fa: "قیمت‌های بازار می‌تواند بین درخواست‌ها تغییر کند." },
  tradingReminder: { en: "Trading reminder", fa: "یادآوری معاملات" },
  tradingReminderText: {
    en: "Practice risk management and understand each order before using any real trading platform.",
    fa: "مدیریت ریسک را تمرین کنید و هر سفارش را پیش از استفاده از هر پلتفرم واقعی معاملاتی درک کنید.",
  },
  tradeHistory: { en: "Trade History", fa: "تاریخچه معاملات" },
  savedDemoPositions: { en: "Your saved demo positions", fa: "پوزیشن‌های آزمایشی ذخیره‌شده شما" },
  loadingTrades: { en: "Loading trades...", fa: "در حال بارگذاری معاملات..." },
  noDemoTrades: { en: "You have not placed any demo trades yet.", fa: "هنوز هیچ معامله آزمایشی ثبت نکرده‌اید." },
  side: { en: "Side", fa: "جهت" },
  entryPrice: { en: "Entry Price", fa: "قیمت ورود" },
  status: { en: "Status", fa: "وضعیت" },
  action: { en: "Action", fa: "عملیات" },
  openStatus: { en: "open", fa: "باز" },
  closedStatus: { en: "closed", fa: "بسته" },
  closing: { en: "Closing...", fa: "در حال بستن..." },
  closeTrade: { en: "Close Trade", fa: "بستن معامله" },
  closed: { en: "Closed", fa: "بسته شد" },

  // ---- Wallet ----
  cryptoNovaWallet: { en: "CryptoNova Wallet", fa: "کیف پول کریپتونوا" },
  totalDemoBalance: { en: "Total Demo Balance", fa: "موجودی کل آزمایشی" },
  simulatedUsdtNoFunds: { en: "Simulated USDT balance · No real funds", fa: "موجودی USDT مجازی · بدون وجه واقعی" },
  addDemoFunds: { en: "Add Demo Funds", fa: "افزودن وجه آزمایشی" },
  withdraw: { en: "Withdraw", fa: "برداشت" },
  couldNotLoadWallet: { en: "Could not load wallet.", fa: "بارگذاری کیف پول ممکن نشد." },
  enterValidAmount: { en: "Enter a valid amount.", fa: "مبلغ معتبر وارد کنید." },
  transactionFailed: { en: "Transaction failed.", fa: "تراکنش ناموفق بود." },
  availableBalance: { en: "Available Balance", fa: "موجودی در دسترس" },
  transactions: { en: "Transactions", fa: "تراکنش‌ها" },
  currency: { en: "Currency", fa: "واحد پول" },
  recentTransactions: { en: "Recent Transactions", fa: "تراکنش‌های اخیر" },
  transactionsSaved: { en: "Transactions saved to your account", fa: "تراکنش‌های ذخیره‌شده در حساب شما" },
  loadingTransactions: { en: "Loading transactions...", fa: "در حال بارگذاری تراکنش‌ها..." },
  noTransactions: { en: "No transactions yet.", fa: "هنوز تراکنشی وجود ندارد." },
  deposit: { en: "Deposit", fa: "واریز" },
  withdrawal: { en: "Withdrawal", fa: "برداشت" },
  walletSecurity: { en: "Wallet Security", fa: "امنیت کیف پول" },
  simulatedWalletText: {
    en: "This is a simulated wallet. No real cryptocurrency is stored, transferred or received.",
    fa: "این یک کیف پول شبیه‌سازی‌شده است. هیچ ارز دیجیتال واقعی ذخیره، انتقال یا دریافت نمی‌شود.",
  },
  demoEnvironmentOnly: { en: "Demo environment only", fa: "فقط محیط آزمایشی" },
  howItWorks: { en: "How it works", fa: "چگونه کار می‌کند" },
  howItWorksText: {
    en: "Demo deposits and withdrawals update your simulated balance. Your transactions are stored in the Django database.",
    fa: "واریزها و برداشت‌های آزمایشی موجودی مجازی شما را به‌روزرسانی می‌کنند. تراکنش‌های شما در پایگاه‌داده Django ذخیره می‌شود.",
  },
  withdrawDemoFunds: { en: "Withdraw Demo Funds", fa: "برداشت وجه آزمایشی" },
  simulatedTransactionUsdt: { en: "Simulated transaction · USDT", fa: "تراکنش شبیه‌سازی‌شده · USDT" },
  amountUsdt: { en: "Amount (USDT)", fa: "مبلغ (USDT)" },
  confirmDemoTransaction: { en: "Confirm Demo Transaction", fa: "تأیید تراکنش آزمایشی" },
  noRealPaymentGateway: { en: "This does not interact with a real payment gateway.", fa: "این با هیچ درگاه پرداخت واقعی تعامل ندارد." },

  // ---- Academy / learn ----
  cryptoNovaAcademyTag: { en: "CRYPTONOVA ACADEMY", fa: "آکادمی کریپتونوا" },
  learnPracticeTitle1: { en: "Learn. Practice.", fa: "یاد بگیرید. تمرین کنید." },
  learnPracticeTitle2: { en: "Trade with confidence.", fa: "با اطمینان معامله کنید." },
  learnDescription: {
    en: "Build your crypto knowledge with structured lessons, practical examples and a learning path designed for every experience level.",
    fa: "دانش ارز دیجیتال خود را با درس‌های ساخت‌یافته، مثال‌های کاربردی و مسیر یادگیری طراحی‌شده برای هر سطح تجربه گسترش دهید.",
  },
  exploreCourses: { en: "Explore courses", fa: "مشاهده دوره‌ها" },
  availableCourses: { en: "Available Courses", fa: "دوره‌های موجود" },
  learningHours: { en: "Learning Hours", fa: "ساعات یادگیری" },
  completedLessons: { en: "Completed Lessons", fa: "درس‌های تکمیل‌شده" },
  learningLevel: { en: "Learning Level", fa: "سطح یادگیری" },
  learningPathsTitle: { en: "Learning Paths", fa: "مسیرهای یادگیری" },
  choosePath: { en: "Choose a path and develop your skills step by step.", fa: "یک مسیر را انتخاب کنید و گام‌به‌گام مهارت‌های خود را گسترش دهید." },
  searchCourses: { en: "Search courses...", fa: "جست‌وجوی دوره‌ها..." },
  all: { en: "All", fa: "همه" },
  beginner: { en: "Beginner", fa: "مبتدی" },
  intermediate: { en: "Intermediate", fa: "متوسط" },
  advanced: { en: "Advanced", fa: "پیشرفته" },
  technicalAnalysisCategory: { en: "Technical Analysis", fa: "تحلیل تکنیکال" },
  riskManagement: { en: "Risk Management", fa: "مدیریت ریسک" },
  trading: { en: "Trading", fa: "معامله‌گری" },
  lessonsCount: { en: "lessons", fa: "درس" },
  yourProgress: { en: "Your progress", fa: "پیشرفت شما" },
  continueLearning: { en: "Continue Learning", fa: "ادامه یادگیری" },
  startCourse: { en: "Start Course", fa: "شروع دوره" },
  noCoursesFound: { en: "No courses found.", fa: "دوره‌ای یافت نشد." },
  quickLessons: { en: "Quick Lessons", fa: "درس‌های سریع" },
  quickLessonsText: { en: "Short lessons to strengthen your fundamentals.", fa: "درس‌های کوتاه برای تقویت مبانی شما." },
  markIncomplete: { en: "Mark incomplete", fa: "علامت‌گذاری ناتمام" },
  markComplete: { en: "Mark complete", fa: "علامت‌گذاری تکمیل" },
  completed: { en: "Completed", fa: "تکمیل شد" },
  academyPreviewNote: {
    en: "Course cards are currently interface previews. Full lesson content, video hosting and persistent learning progress will be connected later.",
    fa: "کارت‌های دوره در حال حاضر پیش‌نمایش رابط کاربری هستند. محتوای کامل درس‌ها، میزبانی ویدیو و پیشرفت یادگیری پایدار بعداً متصل خواهد شد.",
  },

  // ---- Notifications ----
  notificationsTitle: { en: "Notifications", fa: "اعلان‌ها" },
  notificationsDescription: { en: "Stay updated with your CryptoNova activity.", fa: "از فعالیت‌های کریپتونوا خود باخبر باشید." },
  markAllRead: { en: "Mark all as read", fa: "علامت‌گذاری همه به‌عنوان خوانده‌شده" },
  totalNotifications: { en: "Total notifications", fa: "کل اعلان‌ها" },
  unread: { en: "Unread", fa: "خوانده‌نشده" },
  read: { en: "Read", fa: "خوانده شد" },
  readAction: { en: "Read", fa: "خواندن" },
  filterAll: { en: "All", fa: "همه" },
  filterMarket: { en: "Market", fa: "بازار" },
  filterAccount: { en: "Account", fa: "حساب کاربری" },
  filterWallet: { en: "Wallet", fa: "کیف پول" },
  noNotifications: { en: "No notifications here.", fa: "اینجا اعلانی نیست." },
  notificationsTempState: { en: "Notification data is currently stored in temporary page state.", fa: "داده‌های اعلان در حال حاضر در وضعیت موقت صفحه ذخیره می‌شود." },

  // ---- Auth ----
  yourCryptoJourney: { en: "YOUR CRYPTO JOURNEY", fa: "مسیر ارز دیجیتال شما" },
  welcomeBackTitle1: { en: "Welcome back to your", fa: "خوش آمدید به" },
  welcomeBackTitle2: { en: "financial universe.", fa: "دنیای مالی خودتان." },
  welcomeBackText: {
    en: "Continue learning, explore market insights and practice your trading strategies in a simulated environment.",
    fa: "یادگیری را ادامه دهید، بینش‌های بازار را کاوش کنید و استراتژی‌های معاملاتی خود را در محیطی شبیه‌سازی‌شده تمرین کنید.",
  },
  practiceSafeEnvironment: { en: "Practice in a safe environment", fa: "در محیطی امن تمرین کنید" },
  demoTradingNoFunds: { en: "Demo trading · No real funds involved", fa: "معاملات آزمایشی · بدون وجه واقعی" },
  accountAccess: { en: "Account Access", fa: "دسترسی به حساب" },
  signInTitle: { en: "Sign in", fa: "ورود" },
  signInSubtitle: { en: "Enter your account details to continue.", fa: "برای ادامه، اطلاعات حساب خود را وارد کنید." },
  emailAddress: { en: "Email Address", fa: "آدرس ایمیل" },
  password: { en: "Password", fa: "رمز عبور" },
  enterYourPassword: { en: "Enter your password", fa: "رمز عبور خود را وارد کنید" },
  forgotPassword: { en: "Forgot password?", fa: "رمز عبور را فراموش کردید؟" },
  passwordRecoveryNotConfigured: { en: "Password recovery is not configured yet.", fa: "بازیابی رمز عبور هنوز پیکربندی نشده است." },
  hidePassword: { en: "Hide password", fa: "پنهان کردن رمز عبور" },
  showPassword: { en: "Show password", fa: "نمایش رمز عبور" },
  rememberMe: { en: "Remember me", fa: "مرا به خاطر بسپار" },
  signingIn: { en: "Signing in...", fa: "در حال ورود..." },
  pleaseEnterEmailPassword: { en: "Please enter your email and password.", fa: "ایمیل و رمز عبور خود را وارد کنید." },
  unableToSignIn: { en: "Unable to sign in.", fa: "ورود ممکن نشد." },
  newToCryptoNova: { en: "NEW TO CRYPTONOVA?", fa: "تازه‌وارد کریپتونوا هستید؟" },
  createAnAccount: { en: "Create an Account", fa: "ساخت حساب کاربری" },
  educationalNoFunds: {
    en: "CryptoNova is an educational platform. Demo trading does not involve real funds.",
    fa: "کریپتونوا یک پلتفرم آموزشی است. معاملات آزمایشی شامل وجه واقعی نیست.",
  },
  startYourJourney: { en: "START YOUR JOURNEY", fa: "مسیر خود را آغاز کنید" },
  buildKnowledgeTitle1: { en: "Build your knowledge.", fa: "دانش خود را بسازید." },
  buildKnowledgeTitle2: { en: "Explore the markets.", fa: "بازارها را کاوش کنید." },
  registerDescription: {
    en: "Create your account and start learning about digital assets, technical analysis and simulated trading.",
    fa: "حساب خود را بسازید و درباره دارایی‌های دیجیتال، تحلیل تکنیکال و معاملات شبیه‌سازی‌شده یاد بگیرید.",
  },
  learnBeforeTrade: { en: "Learn before you trade", fa: "پیش از معامله یاد بگیرید" },
  educationalToolsSimulatedPractice: { en: "Educational tools and simulated practice", fa: "ابزارهای آموزشی و تمرین شبیه‌سازی‌شده" },
  getStarted: { en: "Get Started", fa: "شروع کنید" },
  createAccountTitle: { en: "Create account", fa: "ساخت حساب کاربری" },
  joinCryptoNova: { en: "Join CryptoNova and start your learning journey.", fa: "به کریپتونوا بپیوندید و مسیر یادگیری خود را آغاز کنید." },
  fullName: { en: "Full Name", fa: "نام کامل" },
  yourName: { en: "Your name", fa: "نام شما" },
  confirmPassword: { en: "Confirm Password", fa: "تأیید رمز عبور" },
  repeatYourPassword: { en: "Repeat your password", fa: "رمز عبور را دوباره وارد کنید" },
  atLeast8Chars: { en: "At least 8 characters", fa: "حداقل ۸ کاراکتر" },
  passwordMin8: { en: "Password must contain at least 8 characters.", fa: "رمز عبور باید حداقل ۸ کاراکتر داشته باشد." },
  passwordsDoNotMatch: { en: "Passwords do not match.", fa: "رمزهای عبور یکسان نیستند." },
  acceptTerms: { en: "Please accept the terms to continue.", fa: "برای ادامه، شرایط را بپذیرید." },
  termsAgreement: {
    en: "I agree to the educational platform terms and understand that demo trading does not use real funds.",
    fa: "شرایط پلتفرم آموزشی را می‌پذیرم و می‌دانم معاملات آزمایشی از وجه واقعی استفاده نمی‌کند.",
  },
  creatingAccount: { en: "Creating account...", fa: "در حال ساخت حساب..." },
  createAccount: { en: "Create Account", fa: "ساخت حساب کاربری" },
  unableToCreateAccount: { en: "Unable to create your account.", fa: "ساخت حساب کاربری ممکن نشد." },
  alreadyHaveAccount: { en: "Already have an account?", fa: "از قبل حساب دارید؟" },

  // ---- Account ----
  accountSettings: { en: "Account Settings", fa: "تنظیمات حساب" },
  manageProfile: { en: "Manage your profile and application preferences.", fa: "پروفایل و تنظیمات برنامه خود را مدیریت کنید." },
  couldNotLoadAccount: { en: "Could not load account.", fa: "بارگذاری حساب ممکن نشد." },
  pleaseSignInEdit: { en: "Please sign in before editing your profile.", fa: "پیش از ویرایش پروفایل وارد شوید." },
  profileUpdated: { en: "Profile updated successfully.", fa: "پروفایل با موفقیت به‌روزرسانی شد." },
  couldNotSaveProfile: { en: "Could not save profile.", fa: "ذخیره پروفایل ممکن نشد." },
  couldNotLogOut: { en: "Could not log out.", fa: "خروج ممکن نشد." },
  guestAccount: { en: "Guest Account", fa: "حساب مهمان" },
  notSignedIn: { en: "You are not signed in.", fa: "شما وارد نشده‌اید." },
  registeredAccount: { en: "Registered Account", fa: "حساب ثبت‌شده" },
  guest: { en: "Guest", fa: "مهمان" },
  personalInformation: { en: "Personal Information", fa: "اطلاعات شخصی" },
  displayName: { en: "Display Name", fa: "نام نمایشی" },
  saving: { en: "Saving...", fa: "در حال ذخیره..." },
  saveChanges: { en: "Save Changes", fa: "ذخیره تغییرات" },
  preferences: { en: "Preferences", fa: "تنظیمات" },
  language: { en: "Language", fa: "زبان" },
  marketAlerts: { en: "Market Alerts", fa: "هشدارهای بازار" },
  marketAlertsDesc: { en: "Receive market notifications.", fa: "اعلان‌های بازار را دریافت کنید." },
  securityAlerts: { en: "Security Alerts", fa: "هشدارهای امنیتی" },
  securityAlertsDesc: { en: "Important account notifications.", fa: "اعلان‌های مهم حساب کاربری." },
  accountSecurity: { en: "Account Security", fa: "امنیت حساب" },
  accountSecurityText: {
    en: "Your account uses Django session authentication and CSRF protection for state-changing requests.",
    fa: "حساب شما از احراز هویت نشست Django و محافظت CSRF برای درخواست‌های تغییردهنده استفاده می‌کند.",
  },
  signOut: { en: "Sign Out", fa: "خروج" },

  // ---- Coin detail extras ----
  saveAsset: { en: "Save asset", fa: "ذخیره ارز" },
  copyPageLink: { en: "Copy page link", fa: "کپی پیوند صفحه" },
  refreshAsset: { en: "Refresh asset", fa: "به‌روزرسانی ارز" },
  couldNotLoadAsset: { en: "Could not load asset details.", fa: "بارگذاری جزئیات ارز ممکن نشد." },
  bullish: { en: "Bullish", fa: "صعودی" },
  bearish: { en: "Bearish", fa: "نزولی" },
  activeCount: { en: "active", fa: "فعال" },
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem("cryptonova_language");
    if (stored === "fa" || stored === "en") setLanguageState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
    document.cookie = `cryptonova_language=${language}; path=/; max-age=31536000; samesite=lax`;
    window.localStorage.setItem("cryptonova_language", language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((current) => (current === "en" ? "fa" : "en"));
  }, []);

  const t = useCallback(
    (key: string) => dictionary[key]?.[language] ?? key,
    [language],
  );

  const direction: "rtl" | "ltr" = language === "fa" ? "rtl" : "ltr";

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      direction,
      setLanguage,
      toggleLanguage,
      t,
    }),
    [language, direction, setLanguage, toggleLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider.");
  }
  return context;
}
