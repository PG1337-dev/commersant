import React, { useEffect, useRef } from 'react';

interface ModalProps {
  title: string;
  headerRight?: React.ReactNode;
  onClose?: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  title,
  headerRight,
  onClose,
  children,
}) => {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    boxRef.current?.focus();
    return () => {
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={boxRef}
        tabIndex={-1}
        className="modal-box"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dos-panel-header">
          <span>{title}</span>
          {headerRight}
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};
