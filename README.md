# KOMMERSANT 202X / КОММЕРСАНТЪ 202X

**[English](#english) | [Русский](#русский)**

> **▶ Play Online / Играть онлайн:** **[https://pg1337-dev.github.io/commersant/](https://pg1337-dev.github.io/commersant/)**
>
> Runs right in your browser (desktop & mobile) — no installation, no backend, progress auto-saves locally.
> Работает прямо в браузере (ПК и телефон) — без установки, прогресс сохраняется автоматически.

---

## English

### Why I Built This

If you ever spent hours in front of a glowing CRT monitor playing the legendary 1991 MS-DOS economic strategy **«Коммерсантъ»** (*Rada Ltd.*), you probably still remember the thrill of watching days tick by, juggling oil prices, bank loans, taxes, shady phone calls, and trying not to end up in court — or in the hospital without a roof over your head.

I loved that game as a kid and wanted to bring its unmistakable DOS-terminal vibe into the 2020s. **KOMMERSANT 202X** keeps the spirit and dark humor of the original, while swapping 90s commodities for today's rollercoaster: **Bitcoin, Ethereum, memecoins, NVIDIA, Tesla, Apple, S&P 500, Brent Oil, and Gold** — complete with market cycles, insider clubs, exchange hacks, and satirical news.

### Play Now

👉 **[https://pg1337-dev.github.io/commersant/](https://pg1337-dev.github.io/commersant/)**

### What's Inside

- **9 Assets Across 3 Classes:** Crypto (`BTC`, `ETH`, `MEME`), Stocks (`NVDA`, `TSLA`, `AAPL`, `SPY` with quarterly dividends), and Commodities (`OIL`, `XAU` Gold as a crisis safe haven).
- **Living Market Engine:** Macro & crypto cycles + correlated volatility + news shocks + 45-day SVG sparklines.
- **Classic Kommersant Survival Loop:**
  - **Bank:** Demand deposits with compounding interest, 90/180-day term deposits, and loans — default for 5 days and court bailiffs liquidate your assets.
  - **Taxes:** Quarterly capital gains & property taxes with shifting rates, penalties, and account freezes.
  - **Lifestyle & Security:** Real estate (rental income & protection from pneumonia), vehicles (unlocking the Private Club & VIP Lounge), and a hardware cold wallet to stop exchange hacks.
  - **Satirical Events:** Billionaire tweets, gray-market BTC calls, sketchy AI-blockchain presales, surprise inheritances, and paid insider tips.
- **Full DOS Keyboard Controls & Mobile Support:**
  - Play entirely from the keyboard (`↑`/`↓` + `Enter`, `1`–`5`, `Space`, `-`/`+`, `F1` for full keymap — works on both EN and RU keyboard layouts!).
  - **6 Speeds:** `⏸`, `0.25x`, `0.5x`, `1x`, `2x`, `4x` — take it slow while learning or crank it up.
  - **3 Retro Themes (`DOS`, `CRT`, `AMB`)**, **RU / EN toggle**, **Web Audio retro beeps**, and a touch-friendly mobile layout.

### Tech Stack & Architecture

Built with **React 19, TypeScript, Vite, and Vitest** — zero bloat, strict types, and a decoupled pure-TypeScript simulation core:

```text
src/
├── engine/          # Pure TS simulation core (assets, market, bank, events, taxes, constants)
├── infra/           # Versioned localStorage persistence & save migration pipeline
├── i18n/            # Strongly typed RU/EN dictionaries + automated EN leak test
├── audio/           # Zero-dependency Web Audio API retro synth
└── ui/              # React 19 retro-terminal UI, useGameSession hook, Modal & sparklines
```

### Run Locally

Requires **Node.js 20+** (Node 22 recommended):

```bash
npm install
npm run dev     # local dev server
npm test        # Vitest suite (engine, storage migrations, i18n)
npm run build   # strict type-check + production bundle
```

### Contributing

**Any contributions are very welcome!** Found a bug, spotted a balance loophole, want to add hilarious new random events, new assets, achievements, or polish the retro UI? Feel free to open an Issue or send a Pull Request — I'd love to build this further with fellow fans of classic DOS games.

### Support

If this game made you smile or brought back warm memories of the old MS-DOS days, you can buy me a coffee ☕:

👉 **[https://buymeacoffee.com/gpvspbn](https://buymeacoffee.com/gpvspbn)**

---

## Русский

### О проекте

Если в детстве ты залипал в легендарного **«Коммерсанта»** 1991 года под MS-DOS (*Rada Ltd.*), то наверняка помнишь этот азарт: дни летят в реальном времени, нужно успевать крутиться с нефтью, кредитами, налогами, сомнительными звонками и не загреметь в суд или в больницу с воспалением лёгких.

Я обожал эту игру в детстве и решил сделать её современное переосмысление для браузера. **КОММЕРСАНТЪ 202X** сохраняет ту самую атмосферу псевдографического DOS-терминала и иронию оригинала, но переносит действие в наши дни — с **Биткоином, Эфириумом, мемкоинами, акциями NVIDIA, Tesla, Apple, S&P 500, нефтью и золотом**, рыночными циклами, закрытыми инсайдерскими клубами и хакерскими атаками.

### Играть онлайн

👉 **[https://pg1337-dev.github.io/commersant/](https://pg1337-dev.github.io/commersant/)**

Ничего скачивать и устанавливать не нужно — игра работает прямо в браузере (и на ПК, и на телефоне), прогресс сохраняется автоматически.

### Что внутри

- **9 активов в 3 классах:** Крипта (`BTC`, `ETH`, `MEME`), Акции (`NVDA`, `TSLA`, `AAPL`, `SPY` с квартальными дивидендами) и Сырьё (`OIL` Нефть и `XAU` Золото как защитный актив в кризис).
- **Живой рынок:** сменяющиеся фазы экономики и криптоциклов, коррелированные колебания, новостные шоки и мини-графики (sparklines).
- **Классическая механика выживания:**
  - **Банк:** вклад до востребования с ежемесячной капитализацией %, срочные вклады на 90/180 дней и кредиты — просрочка более 5 дней приводит к суду и описи имущества.
  - **Налоги:** квартальный налог на прибыль и имущество с плавающей ставкой, штрафами и заморозкой биржи.
  - **Быт и безопасность:** недвижимость (аренда и защита от больницы), авто (доступ в Закрытый клуб и VIP-ложу), холодный кошелёк от взломов криптобиржи.
  - **Сатирические события:** твиты миллиардеров, звонки с «серым» BTC со скидкой, сомнительные ИИ-блокчейн стартапы, внезапное наследство и инсайды за 5–10 дней до новостей.
- **Полное DOS-управление с клавиатуры и мобильная версия:**
  - Можно играть вообще без мыши (`↑`/`↓` + `Enter`, `1`–`5`, `Space`, `-`/`+`, **`F1`** — полная справка по клавишам; работает на любой раскладке RU/EN).
  - **6 скоростей:** `⏸`, `0.25x`, `0.5x`, `1x`, `2x`, `4x` — можно играть неспешно или на максималках.
  - **3 ретро-темы (`DOS`, `CRT`, `AMB`)**, переключение **RU / EN**, ретро-звуки на Web Audio API и удобная адаптация под телефон.

### Архитектура и локальный запуск

Стек: **React 19, TypeScript, Vite, Vitest**. Игровой движок полностью отделён от UI и покрыт тестами:

- **`src/engine/`** — чистое ядро симуляции (`constants.ts`, `assets.ts`, `market.ts`, `bank.ts`, `events.ts`, `simulation.ts`, `utils.ts`, `types.ts`) и тесты (`engine.test.ts`).
- **`src/infra/`** — версионированное хранилище `localStorage` с миграцией сейвов (`storage.ts`, `storage.test.ts`).
- **`src/i18n/`** — строго типизированные словари `RU / EN` и автотест перевода (`i18n.test.ts`).
- **`src/audio/`** — ретро-синтезатор на Web Audio API (`retroSound.ts`).
- **`src/ui/`** — интерфейс терминала на React 19, хук `useGameSession`, компоненты и CSS-темы.

```bash
npm install
npm run dev     # локальный запуск
npm test        # прогон тестов (Vitest)
npm run build   # проверка типов и сборка в ./dist
```

### Контрибьюции

**Любые контрибьюции горячо приветствуются!** Нашли баг, дырку в балансе, придумали классное сатирическое событие, новый актив, достижения или улучшение интерфейса — смело открывайте Issue или присылайте Pull Request. Буду рад развивать проект вместе!

### Поддержать автора

Если игра вам понравилась и напомнила о старых добрых временах MS-DOS — вы можете угостить меня кофе ☕:

👉 **[https://buymeacoffee.com/gpvspbn](https://buymeacoffee.com/gpvspbn)**
