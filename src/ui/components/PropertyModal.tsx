import React, { useState } from 'react';
import {
  COLD_WALLET_PRICE,
  PROPERTY_LIST,
  VEHICLE_LIST,
  VEHICLE_MAP,
} from '../../engine/assets';
import type { GameState, PropertyId, VehicleId } from '../../engine/types';
import { formatMoney, hasResidentialProperty } from '../../engine/utils';
import { getDict, type Locale } from '../../i18n';

interface PropertyModalProps {
  state: GameState;
  locale: Locale;
  onBuyProperty: (id: PropertyId) => string | null;
  onSellProperty: (id: PropertyId) => string | null;
  onBuyVehicle: (id: VehicleId) => string | null;
  onBuyColdWallet: () => string | null;
  onClose: () => void;
}

export const PropertyModal: React.FC<PropertyModalProps> = ({
  state,
  locale,
  onBuyProperty,
  onSellProperty,
  onBuyVehicle,
  onBuyColdWallet,
  onClose,
}) => {
  const d = getDict(locale);
  const [msg, setMsg] = useState<{ text: string; isErr: boolean } | null>(null);
  const currentVeh = VEHICLE_MAP[state.vehicle];
  const tradeIn = Math.round(currentVeh.price * 0.75);

  const run = (fn: () => string | null, okText: string) => {
    const err = fn();
    setMsg(err ? { text: err, isErr: true } : { text: okText, isErr: false });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-label={d.propertyHeader}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dos-panel-header">
          <span>{d.propertyHeader}</span>
          <button className="dos-btn" onClick={onClose}>
            {d.closeEsc}
          </button>
        </div>

        <div className="modal-body">
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
            {d.cash}: <strong style={{ color: 'var(--text)' }}>{formatMoney(state.cash)}</strong> •{' '}
            {d.housingStatusLabel}{' '}
            <strong className={hasResidentialProperty(state) ? 'up' : 'down'}>
              {hasResidentialProperty(state) ? d.housingOwned : d.housingMissing}
            </strong>
          </div>

          <div className="modal-section">
            <h4>{d.realEstateSection}</h4>
            {PROPERTY_LIST.map((prop) => {
              const count = state.properties[prop.id];
              const name = d.properties[prop.id];
              return (
                <div key={prop.id} className="item-row">
                  <div>
                    <strong>{name}</strong> {count > 0 ? d.inStock(count) : ''}
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                      {d.propMeta(
                        formatMoney(prop.price),
                        formatMoney(prop.monthlyRent),
                        formatMoney(prop.monthlyUpkeep)
                      )}
                    </div>
                  </div>
                  <div className="input-row">
                    <button
                      className="dos-btn primary"
                      disabled={state.cash < prop.price}
                      onClick={() => run(() => onBuyProperty(prop.id), `${d.buyBtn}: ${name}`)}
                    >
                      {d.buyBtn}
                    </button>
                    {count > 0 && (
                      <button
                        className="dos-btn danger"
                        onClick={() => run(() => onSellProperty(prop.id), `${d.sellBtn}: ${name}`)}
                      >
                        {d.sellBtn}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="modal-section">
            <h4>{d.vehiclesSection(formatMoney(tradeIn))}</h4>
            {VEHICLE_LIST.map((veh) => {
              const isCurrent = state.vehicle === veh.id;
              const netCost = veh.price - tradeIn;
              const name = d.vehicles[veh.id];
              const clubLabel =
                veh.clubTier === 2
                  ? d.clubAccessVip
                  : veh.clubTier === 1
                  ? d.clubAccessMain
                  : d.clubAccessNone;
              return (
                <div key={veh.id} className="item-row">
                  <div>
                    <strong>{name}</strong> {isCurrent ? d.currentTag : ''}
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                      {d.vehMeta(
                        formatMoney(veh.price),
                        formatMoney(veh.monthlyUpkeep),
                        clubLabel
                      )}
                    </div>
                  </div>
                  <button
                    className={`dos-btn ${isCurrent ? '' : 'primary'}`}
                    disabled={isCurrent || netCost > state.cash}
                    onClick={() => run(() => onBuyVehicle(veh.id), name)}
                  >
                    {isCurrent
                      ? d.selectedBtn
                      : netCost >= 0
                      ? d.payExtraBtn(formatMoney(netCost))
                      : d.receiveBackBtn(formatMoney(-netCost))}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="modal-section">
            <h4>{d.cyberSection}</h4>
            <div className="item-row">
              <div>
                <strong>{d.coldWalletTitle}</strong>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{d.coldWalletDesc}</div>
              </div>
              <button
                className="dos-btn primary"
                disabled={state.coldWalletOwned || state.cash < COLD_WALLET_PRICE}
                onClick={() => run(onBuyColdWallet, d.purchasedBtn)}
              >
                {state.coldWalletOwned ? d.purchasedBtn : d.buyForBtn(formatMoney(COLD_WALLET_PRICE))}
              </button>
            </div>
          </div>

          {msg && <div className={msg.isErr ? 'error-msg' : 'ok-msg'}>{msg.text}</div>}
        </div>
      </div>
    </div>
  );
};
