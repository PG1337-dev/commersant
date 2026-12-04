import React from 'react';
import { ASSET_LIST } from '../../engine/assets';
import type { AssetId, GameState } from '../../engine/types';
import { formatPrice, formatQty } from '../../engine/utils';
import { getDict, type Locale } from '../../i18n';
import type { MarketFilter } from '../hooks/useGameSession';
import { Sparkline } from './Sparkline';

interface MarketTableProps {
  state: GameState;
  locale: Locale;
  filter: MarketFilter;
  selectedIdx: number;
  onFilterChange: (filter: MarketFilter) => void;
  onHoverIdx: (idx: number) => void;
  onSelectAsset: (id: AssetId) => void;
}

export const MarketTable: React.FC<MarketTableProps> = ({
  state,
  locale,
  filter,
  selectedIdx,
  onFilterChange,
  onHoverIdx,
  onSelectAsset,
}) => {
  const d = getDict(locale);
  const visible = ASSET_LIST.filter((a) => filter === 'all' || a.category === filter);

  return (
    <section className="dos-panel">
      <div className="dos-panel-header">
        <span>{d.marketHeader}</span>
        <div className="filter-tabs">
          {(['all', 'crypto', 'stock', 'commodity'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={filter === cat}
              className={`dos-btn ${filter === cat ? 'active' : ''}`}
              onClick={() => onFilterChange(cat)}
            >
              {cat === 'all'
                ? d.filterAll
                : cat === 'crypto'
                ? d.filterCrypto
                : cat === 'stock'
                ? d.filterStock
                : d.filterCommodity}
            </button>
          ))}
        </div>
      </div>

      <div className="cycle-strip">
        <span>
          {d.economyLabel}{' '}
          <strong className={state.macroPhase === 'crisis' ? 'down' : 'up'}>
            {d.macroPhases[state.macroPhase]}
          </strong>
        </span>
        <span>
          {d.cryptoCycleLabel}{' '}
          <strong className={state.cryptoPhase === 'winter' ? 'down' : 'insider'}>
            {d.cryptoPhases[state.cryptoPhase]}
          </strong>
        </span>
      </div>

      <div className="table-wrap">
        <table className="market-table">
          <thead>
            <tr>
              <th>{d.colAsset}</th>
              <th className="num-right">{d.colPrice}</th>
              <th className="num-right">{d.colDayDelta}</th>
              <th className="col-chart">{d.colChart}</th>
              <th className="num-right col-owned">{d.colOwned}</th>
              <th className="num-right col-pnl">{d.colPnl}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((cfg, idx) => {
              const asset = state.assets[cfg.id];
              const isSelected = idx === selectedIdx;
              const deltaPct =
                asset.prevPrice > 0
                  ? ((asset.price - asset.prevPrice) / asset.prevPrice) * 100
                  : 0;
              const pnlPct =
                asset.quantity > 0 && asset.avgBuyPrice > 0
                  ? ((asset.price - asset.avgBuyPrice) / asset.avgBuyPrice) * 100
                  : null;
              const sparkData = asset.history.slice(-45);

              return (
                <tr
                  key={cfg.id}
                  tabIndex={0}
                  role="button"
                  aria-selected={isSelected}
                  aria-label={`${cfg.id} ${d.assets[cfg.id].name}`}
                  className={isSelected ? 'selected-row' : undefined}
                  onMouseEnter={() => onHoverIdx(idx)}
                  onClick={() => onSelectAsset(cfg.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectAsset(cfg.id);
                    }
                  }}
                >
                  <td>
                    <div className="ticker-cell">
                      <span>
                        <span className="cursor-arrow">{isSelected ? '▶ ' : '  '}</span>
                        <span className="ticker-symbol">{cfg.id}</span>
                        <span className="cat-tag">{d.categories[cfg.category]}</span>
                      </span>
                      <span className="ticker-name">{d.assets[cfg.id].name}</span>
                    </div>
                  </td>
                  <td className="num-right">
                    <strong>{formatPrice(asset.price)}</strong>
                  </td>
                  <td className={`num-right ${deltaPct >= 0 ? 'up' : 'down'}`}>
                    {deltaPct >= 0 ? '+' : ''}
                    {deltaPct.toFixed(1)}%
                  </td>
                  <td className="col-chart">
                    <Sparkline data={sparkData} width={110} height={26} />
                  </td>
                  <td className="num-right col-owned">
                    {asset.quantity > 0 ? (
                      <span>{formatQty(asset.quantity)}</span>
                    ) : (
                      <span style={{ color: 'var(--text-dim)' }}>—</span>
                    )}
                  </td>
                  <td className="num-right col-pnl">
                    {pnlPct !== null ? (
                      <span className={pnlPct >= 0 ? 'up' : 'down'}>
                        {pnlPct >= 0 ? '+' : ''}
                        {pnlPct.toFixed(1)}%
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-dim)' }}>—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
