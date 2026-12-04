import React, { useEffect, useState } from 'react';
import { VEHICLE_MAP } from '../../engine/assets';
import type { GameState } from '../../engine/types';
import { formatMoney } from '../../engine/utils';
import { getDict, type Locale } from '../../i18n';

interface ClubModalProps {
  state: GameState;
  locale: Locale;
  onBuyInsider: (tier: 'standard' | 'vip') => string | null;
  onClose: () => void;
}

export const ClubModal: React.FC<ClubModalProps> = ({
  state,
  locale,
  onBuyInsider,
  onClose,
}) => {
  const d = getDict(locale);
  const [msg, setMsg] = useState<{ text: string; isErr: boolean } | null>(null);
  const veh = VEHICLE_MAP[state.vehicle];
  const cooldown = Math.max(0, state.clubCooldownDay - state.day);

  const run = (tier: 'standard' | 'vip') => {
    const err = onBuyInsider(tier);
    setMsg(err ? { text: err, isErr: true } : { text: d.insiderBoughtOk, isErr: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Digit1' && cooldown === 0 && veh.clubTier >= 1 && state.cash >= 2500) {
        e.preventDefault();
        run('standard');
      } else if (e.code === 'Digit2' && cooldown === 0 && veh.clubTier >= 2 && state.cash >= 7500) {
        e.preventDefault();
        run('vip');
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
        aria-label={d.clubHeader}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dos-panel-header">
          <span>{d.clubHeader}</span>
          <button className="dos-btn" onClick={onClose}>
            {d.closeEsc}
          </button>
        </div>

        <div className="modal-body">
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{d.clubIntro}</div>

          {cooldown > 0 && (
            <div className="warn" style={{ fontWeight: 700 }}>
              {d.clubCooldown(cooldown)}
            </div>
          )}

          <div className="modal-section">
            <h4>{d.clubMainSection}</h4>
            <div className="item-row">
              <div>
                <strong>{d.clubMainTitle}</strong>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{d.clubMainDesc}</div>
              </div>
              <button
                type="button"
                className="dos-btn primary"
                disabled={cooldown > 0 || veh.clubTier < 1 || state.cash < 2500}
                onClick={() => run('standard')}
              >
                [1] {veh.clubTier < 1 ? d.needBusinessBtn : d.buyForBtn('$2,500')}
              </button>
            </div>
          </div>

          <div className="modal-section">
            <h4>{d.clubVipSection}</h4>
            <div className="item-row">
              <div>
                <strong>{d.clubVipTitle}</strong>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{d.clubVipDesc}</div>
              </div>
              <button
                type="button"
                className="dos-btn primary"
                disabled={cooldown > 0 || veh.clubTier < 2 || state.cash < 7500}
                onClick={() => run('vip')}
              >
                [2] {veh.clubTier < 2 ? d.needSupercarBtn : d.buyForBtn('$7,500')}
              </button>
            </div>
          </div>

          {state.scheduledShocks.length > 0 && (
            <div className="modal-section">
              <h4>{d.activeTipsSection(state.scheduledShocks.length)}</h4>
              {state.scheduledShocks.map((s) => (
                <div key={s.id} style={{ fontSize: 12 }} className="insider">
                  • {d.tipExpected(s.assetId, Math.max(1, s.triggerDay - state.day))}
                </div>
              ))}
            </div>
          )}

          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
            {d.yourCash} {formatMoney(state.cash)}
          </div>
          {msg && <div className={msg.isErr ? 'error-msg' : 'ok-msg'}>{msg.text}</div>}
        </div>
      </div>
    </div>
  );
};
