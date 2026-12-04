# KOMMERSANT 202X / КОММЕРСАНТЪ 202X

**[English](#english) | [Русский](#русский)**

> A modern 202X reimagining of the cult 1991 MS-DOS economic simulator **«Коммерсантъ»** (Rada Ltd.) — rebuilt as a retro-terminal financial strategy game in React, TypeScript, and Vite.

> **▶ Play Online / Играть онлайн (GitHub Pages):** **[https://pg1337-dev.github.io/commersant/](https://pg1337-dev.github.io/commersant/)**
>
> Works directly in your browser — no installation or backend required! / Работает прямо в браузере, установка не нужна!

---

## English

### Overview

**KOMMERSANT 202X** pays tribute to the legendary 1991 MS-DOS game *Коммерсантъ* (Rada Ltd.), translating its unmistakable pseudo-graphical terminal atmosphere and high-stakes financial survival loop into the 2020s. Instead of trading 1990s commodities, you navigate crypto bull runs and winters, AI chip booms, macro shocks, bank credit lines, tax audits, private club insider tips, and lifestyle assets—all from a crisp retro terminal interface.

### Live Demo

Play directly in your browser (no backend required, progress auto-saved to `localStorage`):

- **https://pg1337-dev.github.io/commersant/**

### Key Features

- **9 Tradable Assets across 3 Classes**
  - **Crypto:** Bitcoin (`BTC`), Ethereum (`ETH`), DogeCoin (`MEME`)
  - **Equities:** NVIDIA (`NVDA`), Tesla (`TSLA`), Apple (`AAPL`), S&P 500 (`SPY`) — with quarterly dividends on dividend-paying stocks
  - **Commodities:** Brent Crude (`OIL`), Gold (`XAU`)
- **Mixed Market Simulation Engine**
  - Combines deterministic multi-phase market/crypto cycles, correlated stochastic returns (market beta & crypto beta), and event-driven shocks with real-time sparklines and price history.
- **Full Banking System**
  - Demand deposits (instant liquidity) and fixed-term deposits (higher yield, early-break penalty).
  - Collateralized/credit-scored loans with due dates, overdue penalties, and **court-ordered asset liquidation** on default.
- **Taxes, Property, Security & Insiders**
  - Periodic tax assessments with deadlines, penalties, and temporary account freezes for non-payment.
  - Real estate (rental income & prestige) and vehicles (status & hospital-risk mitigation).
  - Hardware cold wallet protection against crypto hacks.
  - Private Club insider tips and interactive random life/market events with branching choices.
- **Authentic Retro Terminal UX**
  - **Bilingual UI (RU / EN)** with instant hot-switching and persisted locale preference.
  - **3 Retro Themes:** Classic DOS (`DOS`), Green Phosphor CRT (`CRT`), and Amber Monitor (`AMB`).
  - **Keyboard Shortcuts:** `Space` (pause/resume), `1`–`5` (terminal sections: Market, Bank, Property, Club, Taxes), `1`–`9` (event choices), `Esc` (close modal).
  - **Web Audio API Synth:** Zero-dependency retro sound cues for trades, events, alerts, and notifications (with mute toggle).

### Architecture

The project keeps simulation logic completely decoupled from React rendering:

```text
src/
├── engine/          # Pure TypeScript simulation core (zero React/DOM dependencies)
│   ├── constants.ts # Centralized game balance & economic parameters
│   ├── types.ts     # Domain models & discriminated union event payloads
│   ├── assets.ts    # 9 assets, properties, and vehicles configuration
│   ├── market.ts    # Cycle + stochastic + event-driven price model
│   ├── bank.ts      # Demand/term deposits, loans, and partial court liquidation
│   ├── events.ts    # Random market/life events and choice resolution
│   ├── simulation.ts# Day tick, trading (0.15% fee), taxes, property, cold wallet, insiders
│   ├── utils.ts     # Net worth, ranks, modal queue, date & currency formatting
│   └── engine.test.ts # Vitest unit test suite covering core mechanics & edge cases
├── infra/
│   ├── storage.ts   # Versioned localStorage persistence & save migration pipeline
│   └── storage.test.ts
├── i18n/            # Strongly typed RU/EN localization dictionaries
│   ├── types.ts
│   ├── ru.ts
│   ├── en.ts
│   ├── index.ts
│   └── i18n.test.ts # Automated 200-day EN zero-Cyrillic regression test
├── audio/
│   └── retroSound.ts # Web Audio API retro synthesizer
└── ui/              # React 19 terminal interface & CSS theme tokens
    ├── App.tsx
    ├── hooks/       # useGameSession (game loop, hotkeys, throttled autosave)
    ├── components/  # MarketTable, PortfolioPanel, NewsFeed, Sparkline, Modal, modals
    └── styles/
        └── terminal.css
```

### Local Development & Testing

Requires **Node.js 20+** (Node 22 recommended).

```bash
# Install dependencies
npm install

# Start development server with HMR
npm run dev

# Run Vitest unit test suite
npm test

# Type-check and build production bundle into ./dist
npm run build
```

### GitHub Pages Deployment

This repository includes an automated workflow at [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) that runs `npm ci`, `npm test`, and `npm run build`, then deploys `./dist` to GitHub Pages on every push to `main` (and supports manual triggers via `workflow_dispatch`).

To enable it on GitHub:
1. Open your repository **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).

---

## Русский

> **▶ Играть прямо в браузере:** **[https://pg1337-dev.github.io/commersant/](https://pg1337-dev.github.io/commersant/)**
>
> Игра уже задеплоена на GitHub Pages и готова к запуску — ничего скачивать и устанавливать не нужно, прогресс автоматически сохраняется в `localStorage` браузера.

### О проекте

**КОММЕРСАНТЪ 202X** — это современное переосмысление культового экономического симулятора **«Коммерсантъ»** (Rada Ltd., 1991, MS-DOS) в реалиях 2020-х годов. Игра сохраняет дух и эстетику псевдографического DOS-терминала, перенося азарт выживания на рынке в эпоху криптовалют, бума ИИ-чипов, глобальных макрошоков, банковских кредитов, налоговых проверок и закрытых инсайдерских клубов.

### Ключевые возможности

- **9 торгуемых активов в 3 классах**
  - **Криптовалюты:** Биткоин (`BTC`), Эфириум (`ETH`), ДогиКоин (`MEME`)
  - **Акции:** NVIDIA (`NVDA`), Tesla (`TSLA`), Apple (`AAPL`), S&P 500 (`SPY`) — с квартальными дивидендами по дивидендным бумагам
  - **Сырьё и металлы:** Нефть Brent (`OIL`), Золото (`XAU`)
- **Смешанная рыночная модель**
  - Сочетает фазовые циклы фондового и крипторынка, коррелированную стохастику (бета к рынку и криптоциклу) и событийные шоки с графиками-спарклайнами.
- **Банковская система**
  - Вклады до востребования и срочные депозиты (повышенный процент, штраф за досрочное закрытие).
  - Кредиты со сроком погашения, пенями за просрочку и **судебной ликвидацией имущества** при дефолте.
- **Налоги, недвижимость, защита и инсайды**
  - Налоговые начисления со сроками уплаты, штрафами и блокировкой счетов за неуплату.
  - Недвижимость (арендный доход и статус) и транспорт (престиж и защита от случайных рисков).
  - Аппаратный холодный кошелёк для защиты криптоактивов от взлома.
  - Закрытый клуб с инсайдерскими наводками и случайные события с выбором действий.
- **Атмосфера ретро-терминала**
  - **Два языка (RU / EN)** с мгновенным переключением и сохранением выбора.
  - **3 ретро-темы:** классический DOS (`DOS`), зелёный ЭЛТ-монитор (`CRT`) и янтарный терминал (`AMB`).
  - **Горячие клавиши:** `Space` (пауза/пуск), `1`–`5` (разделы: Рынок, Банк, Имущество, Клуб, Налоги), `1`–`9` (выбор ответа в событиях), `Esc` (закрыть окно).
  - **Синтезатор на Web Audio API:** процедурные ретро-звуки сделок, событий и уведомлений без внешних аудиофайлов (с кнопкой отключения звука).

### Архитектура

Игровой движок полностью отделён от UI-слоя React и покрыт модульными тестами:

- **`src/engine/`** — чистое ядро симуляции на TypeScript (`constants.ts`, `assets.ts`, `market.ts`, `bank.ts`, `events.ts`, `simulation.ts`, `utils.ts`, `types.ts`) и тесты (`engine.test.ts` на Vitest).
- **`src/infra/`** — версионированное хранилище `localStorage` с миграцией сейвов (`storage.ts`, `storage.test.ts`).
- **`src/i18n/`** — строго типизированные словари локализации (`ru.ts`, `en.ts`, `types.ts`, `index.ts`) и автотест перевода (`i18n.test.ts`).
- **`src/audio/`** — ретро-синтезатор на базе Web Audio API (`retroSound.ts`).
- **`src/ui/`** — интерфейс терминала на React 19, хук `useGameSession`, переиспользуемый `Modal`, компоненты таблиц/спарклайнов и CSS-темы (`terminal.css`).

### Локальный запуск и тестирование

Требуется **Node.js 20+** (рекомендуется Node 22).

```bash
# Установка зависимостей
npm install

# Запуск локального dev-сервера
npm run dev

# Запуск модульных тестов (Vitest)
npm test

# Проверка типов и сборка production-бандла в ./dist
npm run build
```

### Деплой на GitHub Pages

В репозитории настроен GitHub Actions workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml), который при каждом пуше в ветку `main` (или вручную через `workflow_dispatch`) выполняет `npm ci`, `npm test`, `npm run build` и публикует `./dist` на GitHub Pages.

Для активации на GitHub:
1. Откройте **Settings → Pages** в настройках репозитория.
2. В разделе **Build and deployment → Source** выберите **GitHub Actions**.
3. Сделайте push в `main` (или запустите workflow вручную во вкладке **Actions**).
