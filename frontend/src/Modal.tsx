// components/modals/Modal.tsx
import React from 'react';
import './modal.css';

type ModalProps = {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

const Modal: React.FC<ModalProps> = ({ visible, onClose, children }) => {
  if (!visible) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn button" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
