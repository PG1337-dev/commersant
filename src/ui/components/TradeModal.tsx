import React, { useEffect, useRef, useState } from 'react';
import { ASSET_MAP } from '../../engine/assets';
import { TRADE_FEE_RATE } from '../../engine/simulation';
import type { AssetId, GameState } from '../../engine/types';
import { formatMoney, formatPrice, formatQty } from '../../engine/utils';
import { getDict, type Locale } from '../../i18n';
import { Sparkline } from './Sparkline';

interface TradeModalProps {
  state: GameState;
  locale: Locale;
  assetId: AssetId;
  onBuy: (assetId: AssetId, qty: number) => string | null;
  onSell: (assetId: AssetId, qty: number) => string | null;
  onClose: () => void;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  state,
  locale,
  assetId,
  onBuy,
  onSell,
  onClose,
}) => {
  const d = getDict(locale);
  const cfg = ASSET_MAP[assetId];
  const asset = state.assets[assetId];
  const [qtyStr, setQtyStr] = useState<string>('');
  const [msg, setMsg] = useState<{ text: string; isErr: boolean } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const maxBuyQty =
    asset.price > 0
      ? Math.floor((state.cash / (asset.price * (1 + TRADE_FEE_RATE))) * 1e6) / 1e6
      : 0;
  const minP = Math.min(...asset.history);
  const maxP = Math.max(...asset.history);
  const posValue = asset.quantity * asset.price;
  const pnl =
    asset.quantity > 0 ? posValue - asset.quantity * asset.avgBuyPrice : 0;

  const execBuy = (qty: number) => {
    const err = onBuy(assetId, qty);
    if (err) setMsg({ text: err, isErr: true });
    else {
      setMsg({ text: d.boughtMsg(formatQty(qty), assetId), isErr: false });
      setQtyStr('');
    }
  };

  const execSell = (qty: number) => {
    const err = onSell(assetId, qty);
    if (err) setMsg({ text: err, isErr: true });
    else {
      setMsg({ text: d.soldMsg(formatQty(qty), assetId), isErr: false });
      setQtyStr('');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;

      if (e.code === 'Digit1' && state.cash >= 1) {
        e.preventDefault();
        execBuy(maxBuyQty * 0.1);
      } else if (e.code === 'Digit2' && state.cash >= 1) {
        e.preventDefault();
        execBuy(maxBuyQty * 0.25);
      } else if (e.code === 'Digit3' && state.cash >= 1) {
        e.preventDefault();
        execBuy(maxBuyQty * 0.5);
      } else if (e.code === 'Digit4' && state.cash >= 1) {
        e.preventDefault();
        execBuy(maxBuyQty);
      } else if (e.code === 'Digit5' && asset.quantity > 0) {
        e.preventDefault();
        execSell(asset.quantity * 0.25);
      } else if (e.code === 'Digit6' && asset.quantity > 0) {
        e.preventDefault();
        execSell(asset.quantity * 0.5);
      } else if (e.code === 'Digit7' && asset.quantity > 0) {
        e.preventDefault();
        execSell(asset.quantity);
      } else if (e.code === 'KeyI') {
        e.preventDefault();
        inputRef.current?.focus();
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
        aria-label={d.tradeHeader(cfg.id, d.assets[cfg.id].name)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dos-panel-header">
          <span>{d.tradeHeader(cfg.id, d.assets[cfg.id].name)}</span>
          <button className="dos-btn" onClick={onClose}>
            {d.closeEsc}
          </button>
        </div>

        <div className="modal-body">
          <div style={{ color: 'var(--text-dim)', fontSize: 12 }}>
            {d.assets[cfg.id].description}
          </div>

          <div className="modal-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
              <span>
                {d.currentPrice}{' '}
                <strong style={{ fontSize: 18, color: 'var(--accent)' }}>
                  {formatPrice(asset.price)}
                </strong>
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                {d.minMaxDays(formatPrice(minP), formatPrice(maxP), asset.history.length)}
              </span>
            </div>
            <Sparkline data={asset.history} width={590} height={110} strokeWidth={2.2} />
          </div>

          <div className="modal-section">
            <h4>{d.yourPosition}</h4>
            <div className="kv-grid">
              <div className="kv-row">
                <span className="kv-key">{d.quantity}</span>
                <span className="kv-val">{formatQty(asset.quantity)}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{d.value}</span>
                <span className="kv-val">{formatMoney(posValue)}</span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{d.avgBuyPrice}</span>
                <span className="kv-val">
                  {asset.avgBuyPrice > 0 ? formatPrice(asset.avgBuyPrice) : '—'}
                </span>
              </div>
              <div className="kv-row">
                <span className="kv-key">{d.pnl}</span>
                <span className={`kv-val ${pnl >= 0 ? 'up' : 'down'}`}>
                  {asset.quantity > 0 ? `${pnl >= 0 ? '+' : ''}${formatMoney(pnl)}` : '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="modal-section">
            <h4>{d.quickBuyHeader(formatMoney(state.cash), (TRADE_FEE_RATE * 100).toFixed(2))}</h4>
            <div className="input-row">
              {[0.1, 0.25, 0.5, 1].map((frac, idx) => (
                <button
                  key={frac}
                  type="button"
                  className="dos-btn primary"
                  disabled={state.cash < 1}
                  onClick={() => execBuy(maxBuyQty * frac)}
                >
                  [{idx + 1}] {frac === 1 ? d.buyAll : d.buyPct(frac * 100)}
                </button>
              ))}
            </div>
            <div className="input-row">
              <input
                ref={inputRef}
                type="number"
                step="any"
                min="0"
                aria-label={d.exactQtyPlaceholder}
                className="dos-input"
                placeholder={`[I] ${d.exactQtyPlaceholder}`}
                value={qtyStr}
                onChange={(e) => setQtyStr(e.target.value)}
              />
              <button type="button" className="dos-btn" onClick={() => execBuy(Number(qtyStr))}>
                {d.buyQtyBtn}
              </button>
              <button
                type="button"
                className="dos-btn danger"
                disabled={asset.quantity <= 0}
                onClick={() => execSell(Number(qtyStr))}
              >
                {d.sellQtyBtn}
              </button>
            </div>
          </div>

          <div className="modal-section">
            <h4>{d.quickSellHeader}</h4>
            <div className="input-row">
              {[0.25, 0.5, 1].map((frac, idx) => (
                <button
                  key={frac}
                  type="button"
                  className="dos-btn danger"
                  disabled={asset.quantity <= 0}
                  onClick={() => execSell(asset.quantity * frac)}
                >
                  [{idx + 5}] {frac === 1 ? d.sellAll : d.sellPct(frac * 100)}
                </button>
              ))}
            </div>
          </div>

          {msg && <div className={msg.isErr ? 'error-msg' : 'ok-msg'}>{msg.text}</div>}
        </div>
      </div>
    </div>
  );
};
