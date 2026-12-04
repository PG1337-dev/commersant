import React, { useEffect, useState } from 'react';
import { getLoanRate, getMaxLoanLimit } from '../../engine/bank';
import type { GameState } from '../../engine/types';
import { formatGameDate, formatMoney } from '../../engine/utils';
import { getDict, type Locale } from '../../i18n';

interface BankModalProps {
  state: GameState;
  locale: Locale;
  onDepositDemand: (amount: number) => string | null;
  onWithdrawDemand: (amount: number) => string | null;
  onWithdrawAllDemand: () => string | null;
  onOpenTermDeposit: (amount: number, days: 90 | 180) => string | null;
  onBreakTermDeposit: (id: string) => string | null;
  onTakeLoan: (amount: number, days: 30 | 90 | 180) => string | null;
  onRepayLoan: (id: string) => string | null;
  onClose: () => void;
}

export const BankModal: React.FC<BankModalProps> = ({
  state,
  locale,
  onDepositDemand,
  onWithdrawDemand,
  onWithdrawAllDemand,
  onOpenTermDeposit,
  onBreakTermDeposit,
  onTakeLoan,
  onRepayLoan,
  onClose,
}) => {
  const d = getDict(locale);
  const [demandAmt, setDemandAmt] = useState('2000');
  const [termAmt, setTermAmt] = useState('5000');
  const [loanAmt, setLoanAmt] = useState('10000');
  const [msg, setMsg] = useState<{ text: string; isErr: boolean } | null>(null);

  const loanLimit = getMaxLoanLimit(state);
  const minLoanRate = getLoanRate(state, 180);
  const totalDemandWithInterest =
    state.bank.demandDeposit + state.bank.accruedDemandInterest;
  const run = (fn: () => string | null, okText: string) => {
    const err = fn();
    setMsg(err ? { text: err, isErr: true } : { text: okText, isErr: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;

      if (e.code === 'KeyD') {
        e.preventDefault();
        run(() => onDepositDemand(Number(demandAmt)), d.okDeposit);
      } else if (e.code === 'KeyW') {
        e.preventDefault();
        run(() => onWithdrawDemand(Number(demandAmt)), d.okWithdraw);
      } else if (e.code === 'KeyA' && totalDemandWithInterest > 0.0001) {
        e.preventDefault();
        run(() => onWithdrawAllDemand(), d.okWithdrawAll);
      } else if (e.code === 'KeyQ') {
        e.preventDefault();
        run(() => onOpenTermDeposit(Number(termAmt), 90), d.okTermOpen(90));
      } else if (e.code === 'KeyE') {
        e.preventDefault();
        run(() => onOpenTermDeposit(Number(termAmt), 180), d.okTermOpen(180));
      } else if (e.code === 'KeyL' && loanLimit >= 1000) {
        e.preventDefault();
        run(() => onTakeLoan(Number(loanAmt), 90), d.okLoanTaken(90));
      } else if (e.code === 'KeyR' && state.bank.loans.length > 0) {
        e.preventDefault();
        const firstLoan = state.bank.loans[0];
        run(() => onRepayLoan(firstLoan.id), d.okLoanRepaid);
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
        aria-label={d.bankHeader}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dos-panel-header">
          <span>{d.bankHeader}</span>
          <button className="dos-btn" onClick={onClose}>
            {d.closeEsc}
          </button>
        </div>

        <div className="modal-body">
          <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
            {d.bankRatesSummary(
              formatMoney(state.cash),
              (state.bank.baseDepositRate * 100).toFixed(1),
              (minLoanRate * 100).toFixed(1)
            )}
          </div>

          {state.hospitalDaysLeft > 0 && (
            <div className="error-msg">{d.bankHospitalWarn(state.hospitalDaysLeft)}</div>
          )}

          {/* Demand Deposit */}
          <div className="modal-section">
            <h4>{d.demandDepositHeader((state.bank.baseDepositRate * 100).toFixed(1))}</h4>
            <div className="kv-row">
              <span className="kv-key">{d.demandBalanceLabel}</span>
              <span className="kv-val up">
                {formatMoney(state.bank.demandDeposit)} (+{formatMoney(state.bank.accruedDemandInterest)})
              </span>
            </div>
            <div className="input-row">
              <input
                type="number"
                className="dos-input"
                value={demandAmt}
                onChange={(e) => setDemandAmt(e.target.value)}
              />
              <button
                type="button"
                className="dos-btn primary"
                onClick={() => run(() => onDepositDemand(Number(demandAmt)), d.okDeposit)}
              >
                [D] {d.depositBtn}
              </button>
              <button
                type="button"
                className="dos-btn"
                onClick={() => run(() => onWithdrawDemand(Number(demandAmt)), d.okWithdraw)}
              >
                [W] {d.withdrawBtn}
              </button>
              <button
                type="button"
                className="dos-btn"
                disabled={totalDemandWithInterest <= 0.0001}
                onClick={() => run(() => onWithdrawAllDemand(), d.okWithdrawAll)}
              >
                [A] {d.withdrawAllBtn}
              </button>
            </div>
          </div>

          {/* Term Deposits */}
          <div className="modal-section">
            <h4>{d.termDepositsHeader}</h4>
            <div className="input-row">
              <input
                type="number"
                className="dos-input"
                value={termAmt}
                onChange={(e) => setTermAmt(e.target.value)}
              />
              <button
                className="dos-btn primary"
                onClick={() =>
                  run(() => onOpenTermDeposit(Number(termAmt), 90), d.okTermOpen(90))
                }
              >
                {d.daysShort(90)} ({((state.bank.baseDepositRate + 0.04) * 100).toFixed(1)}%)
              </button>
              <button
                className="dos-btn primary"
                onClick={() =>
                  run(() => onOpenTermDeposit(Number(termAmt), 180), d.okTermOpen(180))
                }
              >
                {d.daysShort(180)} ({((state.bank.baseDepositRate + 0.06) * 100).toFixed(1)}%)
              </button>
            </div>
            {state.bank.termDeposits.map((dep) => (
              <div key={dep.id} className="item-row">
                <span>
                  <strong>{formatMoney(dep.principal)}</strong> @ {(dep.annualRate * 100).toFixed(1)}%
                  {' '}• {d.untilDate(formatGameDate(dep.maturityDay))}
                </span>
                <button
                  className="dos-btn danger"
                  onClick={() => run(() => onBreakTermDeposit(dep.id), d.okTermBreak)}
                >
                  {d.breakEarlyBtn}
                </button>
              </div>
            ))}
          </div>

          {/* Loans */}
          <div className="modal-section">
            <h4>{d.loansHeader(formatMoney(loanLimit))}</h4>
            <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{d.loansWarning}</div>
            <div className="input-row">
              <input
                type="number"
                className="dos-input"
                value={loanAmt}
                onChange={(e) => setLoanAmt(e.target.value)}
              />
              {([30, 90, 180] as const).map((days) => (
                <button
                  key={days}
                  className="dos-btn"
                  disabled={loanLimit < 1000}
                  onClick={() =>
                    run(() => onTakeLoan(Number(loanAmt), days), d.okLoanTaken(days))
                  }
                >
                  {d.daysShort(days)} ({(getLoanRate(state, days) * 100).toFixed(1)}%)
                </button>
              ))}
            </div>
            {state.bank.loans.map((loan) => (
              <div key={loan.id} className="item-row">
                <span className={loan.overdueDays > 0 ? 'down' : ''}>
                  {d.dueAmount(formatMoney(loan.totalDue), formatGameDate(loan.dueDay), loan.overdueDays)}
                </span>
                <button
                  className="dos-btn primary"
                  disabled={state.cash < loan.totalDue}
                  onClick={() => run(() => onRepayLoan(loan.id), d.okLoanRepaid)}
                >
                  {d.repayBtn}
                </button>
              </div>
            ))}
          </div>

          {msg && <div className={msg.isErr ? 'error-msg' : 'ok-msg'}>{msg.text}</div>}
        </div>
      </div>
    </div>
  );
};
