import React from 'react';
import { getDict, type Locale } from '../../i18n';
import { Modal } from './Modal';

interface HelpModalProps {
  locale: Locale;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ locale, onClose }) => {
  const d = getDict(locale);

  const renderSection = (title: string, rows: Array<{ keys: string; desc: string }>) => (
    <div className="modal-section">
      <h4>{title}</h4>
      <div className="help-table">
        {rows.map((row) => (
          <div key={row.keys} className="help-row">
            <span className="kbd-key">{row.keys}</span>
            <span className="help-desc">{row.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Modal
      title={d.helpHeader}
      onClose={onClose}
      headerRight={
        <button type="button" className="dos-btn" onClick={onClose}>
          {d.closeEsc}
        </button>
      }
    >
      <div style={{ fontSize: 12, color: 'var(--accent)' }}>{d.helpNoteLayout}</div>
      {renderSection(d.helpSecGlobal, d.helpRowsGlobal)}
      {renderSection(d.helpSecMarket, d.helpRowsMarket)}
      {renderSection(d.helpSecModals, d.helpRowsModals)}
    </Modal>
  );
};
