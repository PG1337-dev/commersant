import React from 'react';
import type { ActiveEventModal, EventChoiceId } from '../../engine/types';
import { getDict, type Locale } from '../../i18n';

interface EventModalProps {
  modal: ActiveEventModal;
  locale: Locale;
  onChoice: (choiceId: EventChoiceId) => void;
}

export const EventModal: React.FC<EventModalProps> = ({ modal, locale, onChoice }) => {
  const d = getDict(locale);
  return (
    <div className="modal-backdrop">
      <div className="modal-box" role="dialog" aria-modal="true" aria-label={modal.title}>
        <div className="dos-panel-header">
          <span>★ {modal.title}</span>
          <span>{d.pauseTag}</span>
        </div>
        <div className="modal-body">
          <p className="event-text">{modal.body}</p>
          <div className="choice-list">
            {modal.choices.map((ch, idx) => (
              <button
                key={ch.id}
                className={`dos-btn ${idx === 0 ? 'primary' : ''}`}
                onClick={() => onChoice(ch.id)}
              >
                [{idx + 1}] {ch.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
