import React from 'react';
import type { GameState } from '../../engine/types';
import {
  calcBankDepositsValue,
  calcLoansDebt,
  calcNetWorth,
  calcPortfolioValue,
  calcPropertiesValue,
  calcVehicleValue,
  formatMoney,
  getPlayerRank,
} from '../../engine/utils';
import { getDict, type Locale } from '../../i18n';
import { Sparkline } from './Sparkline';

interface PortfolioPanelProps {
  state: GameState;
  locale: Locale;
  highScore: number;
}

export const PortfolioPanel: React.FC<PortfolioPanelProps> = ({
  state,
  locale,
  highScore,
}) => {
  const d = getDict(locale);
  const netWorth = calcNetWorth(state);
  const portfolioVal = calcPortfolioValue(state);
  const propVal = calcPropertiesValue(state);
  const bankVal = calcBankDepositsValue(state);
  const debtVal = calcLoansDebt(state);

  return (
    <section className="dos-panel">
      <div className="dos-panel-header">
        <span>{d.portfolioHeader}</span>
        <span>
          {d.highScore} {formatMoney(Math.max(highScore, state.peakNetWorth))}
        </span>
      </div>
      <div className="portfolio-body">
        <div className="rank-line">
          <span>
            {d.statusLabel}{' '}
            <strong style={{ color: 'var(--accent)' }}>
              {getPlayerRank(netWorth, locale)}
            </strong>
          </span>
          <Sparkline data={state.netWorthHistory} width={100} height={22} />
        </div>

        <div className="kv-grid">
          <div className="kv-row">
            <span className="kv-key">{d.cash}</span>
            <span className="kv-val">{formatMoney(state.cash)}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">{d.bankDeposits}</span>
            <span className="kv-val up">{formatMoney(bankVal)}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">{d.securitiesPortfolio}</span>
            <span className="kv-val">{formatMoney(portfolioVal)}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">{d.realEstate}</span>
            <span className="kv-val">{formatMoney(propVal)}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">{d.loansDebt}</span>
            <span className={`kv-val ${debtVal > 0 ? 'down' : ''}`}>
              {debtVal > 0 ? `-${formatMoney(debtVal)}` : '$0'}
            </span>
          </div>
          <div className="kv-row">
            <span className="kv-key">{d.taxesDue}</span>
            <span className={`kv-val ${state.tax.unpaidTax > 0 ? 'warn' : ''}`}>
              {formatMoney(state.tax.unpaidTax)}
            </span>
          </div>
        </div>

        <div className="kv-row">
          <span className="kv-key">{d.vehicleAndSecurity}</span>
          <span className="kv-val">
            {d.vehicles[state.vehicle]} ({formatMoney(calcVehicleValue(state))}){' '}
            {state.coldWalletOwned ? `• ${d.walletBadge}` : ''}
          </span>
        </div>
      </div>
    </section>
  );
};
