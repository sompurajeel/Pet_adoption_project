import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { errMsg } from "../api.js";

/* ---------- toasts + confirm dialog ---------- */

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [ask, setAsk] = useState(null);
  const nextId = useRef(1);

  const toast = useCallback((text, kind = "ok") => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  const confirm = useCallback(
    (options) => new Promise((resolve) => setAsk({ ...options, resolve })),
    [],
  );

  const close = (answer) => {
    ask.resolve(answer);
    setAsk(null);
  };

  return (
    <UIContext.Provider value={{ toast, confirm }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.text}
          </div>
        ))}
      </div>
      {ask && (
        <Modal title={ask.title} onClose={() => close(false)} small>
          <p>{ask.body}</p>
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => close(false)}>
              Cancel
            </button>
            <button className={`btn ${ask.danger ? "danger" : "primary"}`} onClick={() => close(true)}>
              {ask.confirmLabel || "Confirm"}
            </button>
          </div>
        </Modal>
      )}
    </UIContext.Provider>
  );
}

export const useToast = () => useContext(UIContext).toast;
export const useConfirm = () => useContext(UIContext).confirm;

/* ---------- modal ---------- */

export function Modal({ title, onClose, children, small }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.activeElement;
    ref.current?.querySelector("input, textarea, select, button.btn")?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${small ? "small" : ""}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

/* ---------- small pieces ---------- */

export function Badge({ value }) {
  return <span className={`badge ${String(value).toLowerCase()}`}>{String(value).toLowerCase()}</span>;
}

export function Field({ label, hint, error, children }) {
  return (
    <label className={`field${error ? " has-error" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? (
        <span className="field-error" role="alert">{error}</span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </label>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      {children && <p>{children}</p>}
    </div>
  );
}

export function Loading({ text = "Loading…" }) {
  return <p className="loading">{text}</p>;
}

export function ErrorNote({ message, onRetry }) {
  return (
    <div className="error-note" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button className="btn ghost small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/** Load data on mount; `reload()` refetches. */
export function useLoad(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      setState({ data: await fn(), loading: false, error: "" });
    } catch (e) {
      setState({ data: null, loading: false, error: errMsg(e, "Could not load this data.") });
    }
  }, deps);
  useEffect(() => {
    run();
  }, [run]);
  return { ...state, reload: run };
}
