import React, { useEffect, useState } from 'react';
import type { GameState } from '../../engine/types';
import { formatGameDate, formatMoney } from '../../engine/utils';
import { getDict, type Locale } from '../../i18n';

interface TaxModalProps {
  state: GameState;
  locale: Locale;
  onPayTaxes: () => string | null;
  onClose: () => void;
}

export const TaxModal: React.FC<TaxModalProps> = ({
  state,
  locale,
  onPayTaxes,
  onClose,
}) => {
  const d = getDict(locale);
  const [msg, setMsg] = useState<{ text: string; isErr: boolean } | null>(null);

  const handlePay = () => {
    const err = onPayTaxes();
    setMsg(err ? { text: err, isErr: true } : { text: d.taxesPaidOk, isErr: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (
        (e.code === 'Enter' || e.code === 'KeyP') &&
        state.tax.unpaidTax > 0 &&
        state.cash >= state.tax.unpaidTax
      ) {
        e.preventDefault();
        handlePay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-label={d.taxHeader}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dos-panel-header">
          <span>{d.taxHeader}</span>
          <button className="dos-btn" onClick={onClose}>
            {d.closeEsc}
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-section">
            <h4>{d.taxStatusSection}</h4>
            <div className="kv-row">
              <span className="kv-key">{d.taxRateLabel}</span>
              <span className="kv-val">{(state.tax.rate * 100).toFixed(0)}%</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">{d.quarterlyProfitLabel}</span>
              <span className={`kv-val ${state.tax.realizedProfitQuarter >= 0 ? 'up' : 'down'}`}>
                {formatMoney(state.tax.realizedProfitQuarter)}
              </span>
            </div>
            <div className="kv-row">
              <span className="kv-key">{d.unpaidTaxLabel}</span>
              <span className={`kv-val ${state.tax.unpaidTax > 0 ? 'warn' : 'up'}`}>
                {formatMoney(state.tax.unpaidTax)}
              </span>
            </div>
            {state.tax.dueDay !== null && (
              <div className="kv-row">
                <span className="kv-key">{d.taxDueDateLabel}</span>
                <span className="kv-val down">{formatGameDate(state.tax.dueDay)}</span>
              </div>
            )}
          </div>

          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{d.taxFootnote}</div>

          <div className="input-row">
            <button
              type="button"
              className="dos-btn primary"
              disabled={state.tax.unpaidTax <= 0 || state.cash < state.tax.unpaidTax}
              onClick={handlePay}
            >
              [P] {d.payTaxesBtn(formatMoney(state.tax.unpaidTax))}
            </button>
          </div>

          {msg && <div className={msg.isErr ? 'error-msg' : 'ok-msg'}>{msg.text}</div>}
        </div>
      </div>
    </div>
  );
};
