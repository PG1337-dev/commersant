import { getActiveLocale, getDict } from '../i18n';
import { ASSET_LIST } from './assets';
import { forceLiquidate } from './bank';
import {
  CLUB_COOLDOWN_DAYS,
  CYBER_LAWYERS_COST,
  HACK_CRYPTO_LOSS_PCT,
} from './constants';
import type { AssetId, EventChoiceId, GameState } from './types';
import { addNews, calcNetWorth, formatMoney, nextId, pushModal } from './utils';

interface ShockTemplate {
  assetId: AssetId;
  dailyDrift: number;
  durationDays: number;
  headline: { ru: string; en: string };
  insiderHint: { ru: string; en: string };
  isPositive: boolean;
}

const SHOCK_TEMPLATES: ShockTemplate[] = [
  {
    assetId: 'MEME',
    dailyDrift: 0.14,
    durationDays: 5,
    headline: {
      ru: 'Миллиардер запостил фото сиба-ину в скафандре — ДогиКоин (MEME) улетает в космос!',
      en: 'Billionaire tweets a Shiba Inu in a spacesuit — DogeCoin (MEME) rockets to the moon!',
    },
    insiderHint: {
      ru: 'В закрытом чате шепчутся, что известный миллиардер готовит мем-твит про MEME.',
      en: 'Private chats whisper that a famous billionaire is drafting a MEME tweet.',
    },
    isPositive: true,
  },
  {
    assetId: 'MEME',
    dailyDrift: -0.13,
    durationDays: 5,
    headline: {
      ru: 'Создатель MEME «случайно» слил кошелёк разработчиков — мемкоин рушится!',
      en: 'MEME founder "accidentally" dumped the dev wallet — memecoin crashes!',
    },
    insiderHint: {
      ru: 'Разработчики MEME выводят ликвидность с бирж — скоро будет дамп.',
      en: 'MEME devs are pulling liquidity from exchanges — a dump is coming.',
    },
    isPositive: false,
  },
  {
    assetId: 'BTC',
    dailyDrift: 0.055,
    durationDays: 8,
    headline: {
      ru: 'Крупнейший пенсионный фонд одобрил покупку BTC — на рынке ажиотаж!',
      en: 'Major pension fund approves BTC allocation — buying frenzy hits the market!',
    },
    insiderHint: {
      ru: 'Институциональный фонд готовит крупный закуп Биткоина на следующей неделе.',
      en: 'An institutional fund is preparing a massive Bitcoin purchase next week.',
    },
    isPositive: true,
  },
  {
    assetId: 'BTC',
    dailyDrift: -0.055,
    durationDays: 7,
    headline: {
      ru: 'Регулятор пригрозил запретить криптообменники — Биткоин резко просел.',
      en: 'Regulators threaten to crack down on crypto exchanges — Bitcoin tumbles.',
    },
    insiderHint: {
      ru: 'Регулятор готовит жёсткое заявление против криптобирж — BTC прольют.',
      en: 'Regulators are drafting harsh rules against crypto exchanges — BTC will dip.',
    },
    isPositive: false,
  },
  {
    assetId: 'ETH',
    dailyDrift: 0.06,
    durationDays: 7,
    headline: {
      ru: 'Обновление сети Эфириума снизило комиссии в 10 раз — ETH растёт!',
      en: 'Ethereum network upgrade slashes gas fees 10x — ETH surges!',
    },
    insiderHint: {
      ru: 'Тестнет Эфириума прошёл идеально, скоро анонс апдейта — ETH пойдёт вверх.',
      en: 'Ethereum testnet passed flawlessly; upgrade announcement will lift ETH.',
    },
    isPositive: true,
  },
  {
    assetId: 'NVDA',
    dailyDrift: 0.05,
    durationDays: 8,
    headline: {
      ru: 'NVIDIA показала ИИ-чип нового поколения: очередь из дата-центров на 3 года вперёд!',
      en: 'NVIDIA unveils next-gen AI chip with a 3-year data center backlog!',
    },
    insiderHint: {
      ru: 'У NVIDIA феноменальный квартальный отчёт и новый ИИ-чип — акции взлетят.',
      en: 'NVIDIA has a blowout earnings report and a new AI chip coming — stock will jump.',
    },
    isPositive: true,
  },
  {
    assetId: 'NVDA',
    dailyDrift: -0.048,
    durationDays: 7,
    headline: {
      ru: 'Ограничения на экспорт полупроводников ударили по акциям NVIDIA.',
      en: 'New semiconductor export curbs hit NVIDIA shares hard.',
    },
    insiderHint: {
      ru: 'Готовятся новые экспортные ограничения на ИИ-чипы — NVDA ждёт коррекция.',
      en: 'Fresh export restrictions on AI chips are coming — expect an NVDA pullback.',
    },
    isPositive: false,
  },
  {
    assetId: 'TSLA',
    dailyDrift: 0.06,
    durationDays: 6,
    headline: {
      ru: 'Tesla запустила беспилотное роботакси в трёх мегаполисах — акции летят вверх!',
      en: 'Tesla launches autonomous robotaxis in three megacities — shares soar!',
    },
    insiderHint: {
      ru: 'Tesla вот-вот получит лицензию на роботакси — TSLA должна выстрелить.',
      en: 'Tesla is days away from robotaxi approval — TSLA is poised to rally.',
    },
    isPositive: true,
  },
  {
    assetId: 'TSLA',
    dailyDrift: -0.058,
    durationDays: 6,
    headline: {
      ru: 'CEO Tesla поссорился с аналитиками в прямом эфире — инвесторы распродают TSLA.',
      en: 'Tesla CEO clashes with analysts live on air — investors dump TSLA.',
    },
    insiderHint: {
      ru: 'На заводе Tesla срыв поставок батарей — отчёт разочарует рынок.',
      en: 'Battery supply bottleneck at Tesla factory — earnings will disappoint.',
    },
    isPositive: false,
  },
  {
    assetId: 'AAPL',
    dailyDrift: 0.032,
    durationDays: 7,
    headline: {
      ru: 'Презентация Apple побила рекорды предзаказов — AAPL обновляет максимумы.',
      en: 'Apple keynote shatters preorder records — AAPL hits new highs.',
    },
    insiderHint: {
      ru: 'Поставщики Apple резко увеличили заказы экранов — продажи будут рекордными.',
      en: 'Apple display suppliers hiked production — record quarterly sales ahead.',
    },
    isPositive: true,
  },
  {
    assetId: 'OIL',
    dailyDrift: 0.045,
    durationDays: 8,
    headline: {
      ru: 'Умер нефтяной шейх, ОПЕК экстренно сокращает добычу — нефть взлетает!',
      en: 'OPEC announces emergency output cuts — Brent oil spikes!',
    },
    insiderHint: {
      ru: 'В кулуарах ОПЕК договорились резко урезать добычу нефти.',
      en: 'Behind closed doors, OPEC agreed to slash oil production.',
    },
    isPositive: true,
  },
  {
    assetId: 'OIL',
    dailyDrift: -0.042,
    durationDays: 7,
    headline: {
      ru: 'Найдены гигантские запасы сланцевой нефти — котировки Brent падают.',
      en: 'Massive shale oil reserves discovered — Brent prices drop.',
    },
    insiderHint: {
      ru: 'Картель не договорился о квотах — нефть скоро пойдёт вниз.',
      en: 'Oil cartel failed to agree on quotas — crude is heading down.',
    },
    isPositive: false,
  },
  {
    assetId: 'XAU',
    dailyDrift: 0.028,
    durationDays: 9,
    headline: {
      ru: 'Центробанки массово скупают слитки — Золото (XAU) уверенно растёт!',
      en: 'Central banks pile into bullion — Gold (XAU) rallies steadily!',
    },
    insiderHint: {
      ru: 'Резервные банки планируют рекордную закупку золота на следующей неделе.',
      en: 'Reserve banks are planning record gold purchases next week.',
    },
    isPositive: true,
  },
];

function getCryptoIds(): AssetId[] {
  return ASSET_LIST.filter((a) => a.category === 'crypto').map((a) => a.id);
}

export function triggerScheduledShocks(state: GameState): void {
  const d = getDict();
  const remaining = [];
  for (const shock of state.scheduledShocks) {
    if (state.day >= shock.triggerDay) {
      if (shock.isFake) {
        addNews(state, d.newsFakeInsider(shock.assetId), 'warn');
      } else {
        state.impulses.push({
          id: nextId('imp'),
          assetId: shock.assetId,
          dailyDrift: shock.dailyDrift,
          daysLeft: shock.durationDays,
          label: shock.headline,
        });
        addNews(state, shock.headline, shock.isPositive ? 'good' : 'bad');
        state.lastSoundCue = shock.isPositive ? 'good' : 'bad';
      }
    } else {
      remaining.push(shock);
    }
  }
  state.scheduledShocks = remaining;
}

export function createInsiderTip(
  state: GameState,
  cost: number,
  accuracy: number,
  rng: () => number = Math.random
): string | null {
  const d = getDict();
  if (state.cash < cost) return d.errNotEnoughCashNeed(formatMoney(cost));
  state.cash -= cost;

  const loc = getActiveLocale();
  const tpl = SHOCK_TEMPLATES[Math.floor(rng() * SHOCK_TEMPLATES.length)];
  const delay = 5 + Math.floor(rng() * 6);
  const isFake = rng() > accuracy;

  state.scheduledShocks.push({
    id: nextId('shock'),
    triggerDay: state.day + delay,
    assetId: tpl.assetId,
    dailyDrift: tpl.dailyDrift,
    durationDays: tpl.durationDays,
    headline: tpl.headline[loc],
    isPositive: tpl.isPositive,
    isFake,
  });

  state.clubCooldownDay = state.day + CLUB_COOLDOWN_DAYS;
  state.lastSoundCue = 'event';
  addNews(state, d.newsInsiderTip(delay, tpl.insiderHint[loc]), 'insider');
  return null;
}

export function maybeTriggerRandomEvent(
  state: GameState,
  rng: () => number = Math.random
): void {
  if (state.activeModal || state.gameOver) return;
  const loc = getActiveLocale();
  const d = getDict(loc);

  // 1. Ambient market news (~5.5% chance per day)
  if (rng() < 0.055) {
    const tpl = SHOCK_TEMPLATES[Math.floor(rng() * SHOCK_TEMPLATES.length)];
    const headline = tpl.headline[loc];
    state.impulses.push({
      id: nextId('imp'),
      assetId: tpl.assetId,
      dailyDrift: tpl.dailyDrift * 0.8,
      daysLeft: tpl.durationDays,
      label: headline,
    });
    addNews(state, headline, tpl.isPositive ? 'good' : 'bad');
    return;
  }

  // 2. Interactive satirical modal events (~1.8% chance per day, after day 10)
  if (state.day < 10 || rng() >= 0.018) return;

  const roll = rng();

  if (roll < 0.2) {
    const amount = Math.round((4500 + rng() * 14000) / 100) * 100;
    state.lastSoundCue = 'event';
    pushModal(state, {
      id: nextId('evt'),
      title: d.modalInheritTitle,
      category: 'news',
      body: d.modalInheritBody(formatMoney(amount)),
      choices: [{ id: 'inherit_accept', label: d.modalInheritBtn(formatMoney(amount)) }],
      payload: { kind: 'inherit', amount },
    });
  } else if (roll < 0.42) {
    if (state.hospitalDaysLeft > 0 || state.tax.accountFrozenDays > 0) return;
    const btcPrice = state.assets.BTC.price;
    const qty = Number((0.15 + rng() * 0.35).toFixed(2));
    const cost = Math.round(qty * btcPrice * 0.6);
    if (state.cash >= cost) {
      state.lastSoundCue = 'event';
      pushModal(state, {
        id: nextId('evt'),
        title: d.modalGrayBtcTitle,
        category: 'call',
        body: d.modalGrayBtcBody(qty, formatMoney(cost)),
        choices: [
          { id: 'gray_btc_buy', label: d.modalGrayBtcBuyBtn(formatMoney(cost)) },
          { id: 'decline', label: d.modalGrayBtcDeclineBtn },
        ],
        payload: { kind: 'gray_btc', qty, cost },
      });
    }
  } else if (roll < 0.62) {
    const cryptoTotal = getCryptoIds().reduce(
      (sum, id) => sum + state.assets[id].quantity * state.assets[id].price,
      0
    );
    if (cryptoTotal > 3000) {
      state.lastSoundCue = 'event';
      if (state.coldWalletOwned) {
        pushModal(state, {
          id: nextId('evt'),
          title: d.modalHackProtectedTitle,
          category: 'news',
          body: d.modalHackProtectedBody,
          choices: [{ id: 'ack', label: d.modalHackProtectedBtn }],
          payload: { kind: 'ack' },
        });
      } else {
        pushModal(state, {
          id: nextId('evt'),
          title: d.modalHackTitle,
          category: 'news',
          body: d.modalHackBody,
          choices: [
            { id: 'hack_lawyers', label: d.modalHackLawyersBtn },
            { id: 'hack_accept', label: d.modalHackAcceptBtn },
          ],
          payload: { kind: 'hack', lossPct: HACK_CRYPTO_LOSS_PCT },
        });
      }
    }
  } else if (roll < 0.8) {
    let newRate = Number((0.1 + rng() * 0.14).toFixed(2));
    if (Math.abs(newRate - state.tax.rate) < 0.005) {
      newRate =
        state.tax.rate >= 0.2
          ? Number((state.tax.rate - 0.03).toFixed(2))
          : Number((state.tax.rate + 0.03).toFixed(2));
    }
    state.lastSoundCue = 'event';
    pushModal(state, {
      id: nextId('evt'),
      title: d.modalTaxDecreeTitle,
      category: 'tax',
      body: d.modalTaxDecreeBody(
        (state.tax.rate * 100).toFixed(0),
        (newRate * 100).toFixed(0)
      ),
      choices: [{ id: 'tax_decree', label: d.modalAck }],
      payload: { kind: 'tax_decree', newRate },
    });
  } else {
    if (state.hospitalDaysLeft > 0) return;
    const invest = Math.min(Math.max(2000, Math.round(state.cash * 0.18)), 25000);
    if (state.cash >= invest) {
      state.lastSoundCue = 'event';
      pushModal(state, {
        id: nextId('evt'),
        title: d.modalStartupTitle,
        category: 'call',
        body: d.modalStartupBody(formatMoney(invest)),
        choices: [
          { id: 'startup_invest', label: d.modalStartupInvestBtn(formatMoney(invest)) },
          { id: 'decline', label: d.modalStartupDeclineBtn },
        ],
        payload: { kind: 'startup', invest },
      });
    }
  }
}

export function resolveEventChoice(
  state: GameState,
  choiceId: EventChoiceId,
  rng: () => number = Math.random
): void {
  const modal = state.activeModal;
  if (!modal) return;
  const d = getDict();
  const payload = modal.payload;

  switch (choiceId) {
    case 'inherit_accept': {
      if (payload?.kind === 'inherit') {
        state.cash += payload.amount;
        state.lastSoundCue = 'good';
        addNews(state, d.newsInherited(formatMoney(payload.amount)), 'good');
      }
      break;
    }
    case 'gray_btc_buy': {
      if (payload?.kind === 'gray_btc' && state.cash >= payload.cost) {
        const { qty, cost } = payload;
        state.cash -= cost;
        if (rng() < 0.3) {
          const fine = Math.round(cost * 0.45);
          state.tax.accountFrozenDays = 10;
          if (state.cash >= fine) {
            state.cash -= fine;
          } else {
            const soldLog = forceLiquidate(state, fine);
            state.cash -= fine;
            if (soldLog.length > 0) {
              addNews(state, d.newsGrayBtcLiquidation(soldLog.join('; ')), 'bad');
            }
            if (state.cash < 0 && calcNetWorth(state) <= 0) {
              state.gameOver = true;
              state.gameOverReason = d.gameOverGrayBtc(formatMoney(fine));
            }
          }
          state.lastSoundCue = 'court';
          addNews(state, d.newsGrayBtcCaught(formatMoney(fine)), 'bad');
        } else {
          const btc = state.assets.BTC;
          const totalQty = btc.quantity + qty;
          btc.avgBuyPrice =
            totalQty > 0
              ? (btc.quantity * btc.avgBuyPrice + cost) / totalQty
              : btc.price;
          btc.quantity = Number(totalQty.toFixed(6));
          state.lastSoundCue = 'good';
          addNews(state, d.newsGrayBtcOk(qty), 'good');
        }
      }
      break;
    }
    case 'hack_lawyers': {
      if (state.cash >= CYBER_LAWYERS_COST) {
        state.cash -= CYBER_LAWYERS_COST;
        state.lastSoundCue = 'trade';
        addNews(state, d.newsHackLawyersOk, 'warn');
        break;
      }
      const lossPct = payload?.kind === 'hack' ? payload.lossPct : HACK_CRYPTO_LOSS_PCT;
      getCryptoIds().forEach((id) => {
        state.assets[id].quantity = Number(
          (state.assets[id].quantity * (1 - lossPct)).toFixed(6)
        );
      });
      state.lastSoundCue = 'bad';
      addNews(state, d.newsHackNoCash, 'bad');
      break;
    }
    case 'hack_accept': {
      const lossPct = payload?.kind === 'hack' ? payload.lossPct : HACK_CRYPTO_LOSS_PCT;
      getCryptoIds().forEach((id) => {
        state.assets[id].quantity = Number(
          (state.assets[id].quantity * (1 - lossPct)).toFixed(6)
        );
      });
      state.lastSoundCue = 'bad';
      addNews(state, d.newsHackLost, 'bad');
      break;
    }
    case 'tax_decree': {
      if (payload?.kind === 'tax_decree') {
        state.tax.rate = payload.newRate;
        addNews(state, d.newsTaxRateChanged((payload.newRate * 100).toFixed(0)), 'warn');
      }
      break;
    }
    case 'startup_invest': {
      if (payload?.kind === 'startup' && state.cash >= payload.invest) {
        const { invest } = payload;
        state.cash -= invest;
        if (rng() < 0.45) {
          const payout = Math.round(invest * 2.8);
          state.cash += payout;
          state.tax.realizedProfitQuarter += payout - invest;
          state.lastSoundCue = 'good';
          addNews(state, d.newsStartupWin(formatMoney(payout)), 'good');
        } else {
          state.lastSoundCue = 'bad';
          addNews(state, d.newsStartupRug(formatMoney(invest)), 'bad');
        }
      }
      break;
    }
    case 'ack':
    case 'decline':
      break;
    default: {
      const _exhaustive: never = choiceId;
      void _exhaustive;
    }
  }

  state.activeModal =
    state.modalQueue && state.modalQueue.length > 0
      ? (state.modalQueue.shift() ?? null)
      : null;
}
