import React, { createContext, useContext, useMemo, useState } from "react";

const UiCtx = createContext(null);

export function UiProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [modal, setModal] = useState(null); // {title, body, actions}

  const pushToast = (message, kind = "info") => {
    const id = Math.random().toString(16).slice(2);
    const t = { id, message, kind };
    setToasts((prev) => [t, ...prev].slice(0, 4));
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 2200);
  };

  const openModal = (m) => setModal(m);
  const closeModal = () => setModal(null);

  const value = useMemo(() => ({ toasts, pushToast, modal, openModal, closeModal }), [toasts, modal]);

  return (
    <UiCtx.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} />
      <Modal modal={modal} onClose={closeModal} />
    </UiCtx.Provider>
  );
}

export function useUi() {
  const v = useContext(UiCtx);
  if (!v) throw new Error("useUi must be used inside UiProvider");
  return v;
}

function ToastStack({ toasts }) {
  return (
    <div className="toastStack" aria-live="polite" aria-relevant="additions">
      {toasts.map((t) => (
        <div key={t.id} className={"toast " + t.kind}>
          {t.message}
        </div>
      ))}
    </div>
  );
}

function Modal({ modal, onClose }) {
  if (!modal) return null;
  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <div className="modalTitle">{modal.title}</div>
          <button className="iconBtn" type="button" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modalBody">{modal.body}</div>
        <div className="modalFooter">
          {(modal.actions ?? []).map((a, idx) => (
            <button
              key={idx}
              type="button"
              className={a.variant === "primary" ? "primaryBtn" : "ghostAction"}
              onClick={a.onClick}
            >
              {a.label}
            </button>
          ))}
          <button type="button" className="ghostAction" onClick={onClose}>סגור</button>
        </div>
      </div>
    </div>
  );
}
