import React from 'react';
import {
  breakTermDeposit,
  depositDemand,
  openTermDeposit,
  repayLoan,
  takeLoan,
  withdrawAllDemand,
  withdrawDemand,
} from '../engine/bank';
import { resolveEventChoice } from '../engine/events';
import {
  buyAsset,
  buyClubInsider,
  buyColdWallet,
  buyProperty,
  buyVehicle,
  payTaxes,
  sellAsset,
  sellProperty,
} from '../engine/simulation';
import type { GameSpeed, ThemeId } from '../engine/types';
import {
  calcNetWorth,
  formatGameDate,
  formatMoney,
  getPlayerRank,
} from '../engine/utils';
import { getDict } from '../i18n';
import { BankModal } from './components/BankModal';
import { ClubModal } from './components/ClubModal';
import { EventModal } from './components/EventModal';
import { HelpModal } from './components/HelpModal';
import { MarketTable } from './components/MarketTable';
import { Modal } from './components/Modal';
import { NewsFeed } from './components/NewsFeed';
import { PortfolioPanel } from './components/PortfolioPanel';
import { PropertyModal } from './components/PropertyModal';
import { TaxModal } from './components/TaxModal';
import { TradeModal } from './components/TradeModal';
import { useGameSession } from './hooks/useGameSession';

const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'dos', label: 'DOS' },
  { id: 'green', label: 'CRT' },
  { id: 'amber', label: 'AMB' },
];

export const App: React.FC = () => {
  const {
    state,
    locale,
    setLocale,
    theme,
    setTheme,
    muted,
    setMuted,
    dialog,
    setDialog,
    highScore,
    filter,
    setFilter,
    selectedIdx,
    setSelectedIdx,
    mutate,
    handleRestart,
  } = useGameSession();

  const d = getDict(locale);
  const netWorth = calcNetWorth(state);
  const overdueLoans = state.bank.loans.some((l) => l.overdueDays > 0);

  const alerts: { id: string; text: string }[] = [];
  if (state.hospitalDaysLeft > 0) {
    alerts.push({ id: 'hospital', text: d.alertHospital(state.hospitalDaysLeft) });
  }
  if (state.tax.accountFrozenDays > 0) {
    alerts.push({ id: 'frozen', text: d.alertFrozen(state.tax.accountFrozenDays) });
  }
  if (state.tax.unpaidTax > 0 && state.tax.dueDay) {
    alerts.push({
      id: 'tax',
      text: d.alertTaxDue(formatMoney(state.tax.unpaidTax), formatGameDate(state.tax.dueDay)),
    });
  }
  if (overdueLoans) {
    alerts.push({ id: 'loan', text: d.alertOverdueLoan });
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-block">
          <span className="brand-title">{d.appTitle}</span>
          <span className="date-badge">
            {formatGameDate(state.day)} ({d.dayLabel} {state.day})
          </span>
        </div>

        <div className="top-metrics">
          <div className="metric-item">
            <span className="metric-label">{d.cash}</span>
            <span className="metric-value">{formatMoney(state.cash)}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">{d.netWorth}</span>
            <span className="metric-value" style={{ color: 'var(--accent)' }}>
              {formatMoney(netWorth)}
            </span>
          </div>
          <div className="metric-item">
            <span className="metric-label">{d.health}</span>
            <span className={`metric-value ${state.health < 60 ? 'down' : 'up'}`}>
              {state.health}%
            </span>
          </div>
        </div>

        <div className="top-controls">
          <div className="speed-group">
            {([0, 0.25, 0.5, 1, 2, 4] as GameSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                className={`dos-btn ${state.speed === spd ? 'active' : ''}`}
                aria-pressed={state.speed === spd}
                onClick={() =>
                  mutate((draft) => {
                    draft.speed = spd;
                  })
                }
                title={spd === 0 ? `${d.pause} (Space)` : `${d.speedTooltip} ${spd}x`}
              >
                {spd === 0 ? '⏸' : `${spd}x`}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="dos-btn"
            aria-pressed={muted}
            onClick={() => setMuted((m) => !m)}
            title={d.soundTooltip}
            aria-label={d.soundTooltip}
          >
            {muted ? '🔇' : '🔊'}
          </button>

          <button
            type="button"
            className="dos-btn"
            onClick={() => {
              const idx = THEMES.findIndex((t) => t.id === theme);
              setTheme(THEMES[(idx + 1) % THEMES.length].id);
            }}
            title={d.themeTooltip}
          >
            {THEMES.find((t) => t.id === theme)?.label}
          </button>

          <button
            type="button"
            className="dos-btn"
            onClick={() => setLocale((l) => (l === 'ru' ? 'en' : 'ru'))}
            title={d.langTooltip}
            aria-label={d.langTooltip}
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            className="dos-btn danger"
            onClick={() => setDialog({ type: 'confirmReset' })}
            title={d.resetTooltip}
          >
            {d.reset}
          </button>
        </div>
      </header>

      {alerts.length > 0 && (
        <div className="alert-strip" role="alert">
          {alerts.map((a) => (
            <span key={a.id}>⚠ {a.text}</span>
          ))}
        </div>
      )}

      <main className="main-grid">
        <MarketTable
          state={state}
          locale={locale}
          filter={filter}
          selectedIdx={selectedIdx}
          onFilterChange={setFilter}
          onHoverIdx={setSelectedIdx}
          onSelectAsset={(assetId) => setDialog({ type: 'trade', assetId })}
        />
        <div className="right-column">
          <PortfolioPanel state={state} locale={locale} highScore={highScore} />
          <NewsFeed news={state.news} locale={locale} />
        </div>
      </main>

      <nav className="hotkey-bar" aria-label={d.navMainAria}>
        <button type="button" className="hotkey-btn" onClick={() => setDialog(null)}>
          <span className="hotkey-key">1</span> {d.navMarket}
        </button>
        <button
          type="button"
          className="hotkey-btn"
          onClick={() => setDialog({ type: 'bank' })}
        >
          <span className="hotkey-key">2</span> {d.navBank}
          {overdueLoans && <span className="badge-dot">!</span>}
        </button>
        <button
          type="button"
          className="hotkey-btn"
          onClick={() => setDialog({ type: 'property' })}
        >
          <span className="hotkey-key">3</span> {d.navProperty}
        </button>
        <button
          type="button"
          className="hotkey-btn"
          onClick={() => setDialog({ type: 'club' })}
        >
          <span className="hotkey-key">4</span> {d.navClub}
        </button>
        <button
          type="button"
          className="hotkey-btn"
          onClick={() => setDialog({ type: 'tax' })}
        >
          <span className="hotkey-key">5</span> {d.navTaxes}
          {state.tax.unpaidTax > 0 && <span className="badge-dot">!</span>}
        </button>
        <button
          type="button"
          className="hotkey-btn"
          onClick={() => setDialog({ type: 'help' })}
        >
          <span className="hotkey-key">F1</span> {d.navHelp}
        </button>
        <button
          type="button"
          className="hotkey-btn"
          onClick={() =>
            mutate((draft) => {
              draft.speed = draft.speed === 0 ? 1 : 0;
            })
          }
        >
          <span className="hotkey-key">SPACE</span> {state.speed === 0 ? d.play : d.pause}
        </button>
      </nav>

      {dialog?.type === 'trade' && (
        <TradeModal
          state={state}
          locale={locale}
          assetId={dialog.assetId}
          onBuy={(id, qty) => mutate((draft) => buyAsset(draft, id, qty))}
          onSell={(id, qty) => mutate((draft) => sellAsset(draft, id, qty))}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.type === 'bank' && (
        <BankModal
          state={state}
          locale={locale}
          onDepositDemand={(amt) => mutate((draft) => depositDemand(draft, amt))}
          onWithdrawDemand={(amt) => mutate((draft) => withdrawDemand(draft, amt))}
          onWithdrawAllDemand={() => mutate((draft) => withdrawAllDemand(draft))}
          onOpenTermDeposit={(amt, days) => mutate((draft) => openTermDeposit(draft, amt, days))}
          onBreakTermDeposit={(id) => mutate((draft) => breakTermDeposit(draft, id))}
          onTakeLoan={(amt, days) => mutate((draft) => takeLoan(draft, amt, days))}
          onRepayLoan={(id) => mutate((draft) => repayLoan(draft, id))}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.type === 'property' && (
        <PropertyModal
          state={state}
          locale={locale}
          onBuyProperty={(id) => mutate((draft) => buyProperty(draft, id))}
          onSellProperty={(id) => mutate((draft) => sellProperty(draft, id))}
          onBuyVehicle={(id) => mutate((draft) => buyVehicle(draft, id))}
          onBuyColdWallet={() => mutate((draft) => buyColdWallet(draft))}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.type === 'club' && (
        <ClubModal
          state={state}
          locale={locale}
          onBuyInsider={(tier) => mutate((draft) => buyClubInsider(draft, tier))}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.type === 'tax' && (
        <TaxModal
          state={state}
          locale={locale}
          onPayTaxes={() => mutate((draft) => payTaxes(draft))}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog?.type === 'help' && (
        <HelpModal locale={locale} onClose={() => setDialog(null)} />
      )}

      {dialog?.type === 'confirmReset' && (
        <Modal
          title={d.resetConfirmHeader}
          onClose={() => setDialog(null)}
          headerRight={
            <button type="button" className="dos-btn" onClick={() => setDialog(null)}>
              {d.cancelEsc}
            </button>
          }
        >
          <p className="event-text">{d.resetConfirmBody}</p>
          <div className="input-row">
            <button type="button" className="dos-btn danger" onClick={handleRestart}>
              {d.resetConfirmYes}
            </button>
            <button type="button" className="dos-btn" onClick={() => setDialog(null)}>
              {d.cancelBtn}
            </button>
          </div>
        </Modal>
      )}

      {state.activeModal && (
        <EventModal
          modal={state.activeModal}
          locale={locale}
          onChoice={(choiceId) => mutate((draft) => resolveEventChoice(draft, choiceId))}
        />
      )}

      {state.gameOver && (
        <Modal title={d.gameOverHeader}>
          <p className="event-text down">{state.gameOverReason}</p>
          <div className="modal-section">
            <div className="kv-row">
              <span className="kv-key">{d.daysSurvived}</span>
              <span className="kv-val">{state.day}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">{d.peakNetWorth}</span>
              <span className="kv-val up">{formatMoney(state.peakNetWorth)}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">{d.achievedRank}</span>
              <span className="kv-val">{getPlayerRank(state.peakNetWorth, locale)}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">{d.totalTrades}</span>
              <span className="kv-val">{state.totalTrades}</span>
            </div>
          </div>
          <button type="button" className="dos-btn primary" onClick={handleRestart}>
            {d.startNewCareer}
          </button>
        </Modal>
      )}
    </div>
  );
};
