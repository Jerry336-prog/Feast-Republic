import { useEffect, useRef, useId, Component } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { useUI } from "../stores/sessionStore";
import { errorMessage, isDemo } from "../services/api";
import { label } from "../utils/commerce";
export function PageHeading({
  eyebrow = "FEAST REPUBLIC",
  title,
  description,
  children,
}) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <div className="heading-row">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
export function Status({ value }) {
  return (
    <span className={`status status-${String(value).toLowerCase()}`}>
      {label(String(value))}
    </span>
  );
}
export function Empty({
  title = "Nothing here yet",
  description,
  action = "/menu",
  actionText = "Explore the menu",
  icon = "bag",
  headingLevel = 2,
}) {
  const Heading = `h${headingLevel}`;
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={32} />
      </span>
      <Heading>{title}</Heading>
      {description && <p>{description}</p>}
      {action && (
        <Link to={action} className="button">
          {actionText}
          <Icon name="arrow" />
        </Link>
      )}
    </div>
  );
}
export function Loading({ variant = "cards", count = 3 }) {
  const blocks = Array.from({ length: count }, (_, index) => index);
  return (
    <div
      role="status"
      aria-label="Loading content"
      className={`page-skeleton page-skeleton-${variant}`}
    >
      {variant === "meal" ? (
        <>
          <div className="skeleton-meal-media" />
          <div className="skeleton-meal-copy">
            <span className="skeleton-line short" />
            <span className="skeleton-line title" />
            <span className="skeleton-line" />
            <span className="skeleton-line" />
            <div className="skeleton-option-row" />
            <div className="skeleton-button" />
          </div>
        </>
      ) : variant === "form" ? (
        <>
          <span className="skeleton-line title" />
          {blocks.slice(0, 5).map((index) => (
            <div className="skeleton-form-row" key={index} />
          ))}
          <div className="skeleton-button" />
        </>
      ) : variant === "table" ? (
        <>
          <div className="skeleton-toolbar" />
          <div className="skeleton-table">
            {blocks.slice(0, 6).map((index) => (
              <div key={index} />
            ))}
          </div>
        </>
      ) : variant === "list" ? (
        <div className="skeleton-list">
          {blocks.slice(0, 5).map((index) => (
            <div className="skeleton-list-row" key={index}>
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : (
        <div className="skeleton-grid">
          {blocks.map((value) => (
            <div className="skeleton-card" key={value}>
              <div />
              <span />
              <span />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export function ErrorState({ error, retry }) {
  return (
    <div role="alert" className="error-state">
      <Icon name="alert" />
      <h2>We couldn’t load this</h2>
      <p>{errorMessage(error)}</p>
      {retry && (
        <button className="button outline" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
export function DataState({ query, children, loading = "cards" }) {
  if (query.isPending) return <Loading variant={loading} />;
  if (query.isError)
    return <ErrorState error={query.error} retry={query.refetch} />;
  return children(query.data);
}
export function DemoNotice({ children }) {
  return isDemo ? (
    <div className="demo-notice">
      <Icon name="eye" size={16} />
      <span>
        {children ||
          "Demonstration mode · sample data. No real orders, payments or accounts."}
      </span>
    </div>
  ) : null;
}
export function Field({ label: caption, children, full = false, ...props }) {
  return (
    <label className={full ? "full" : ""}>
      <span>{caption}</span>
      {children || <input {...props} />}
    </label>
  );
}
export function FormMessage({ message, error = false }) {
  return message ? (
    <p
      className={error ? "form-message error" : "form-message"}
      role={error ? "alert" : "status"}
    >
      {message}
    </p>
  ) : null;
}
export function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const element = ref.current;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
    return () => {
      if (element.open) element.close();
    };
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={onClose}
    >
      <div className="dialog-heading">
        <h2 id={titleId}>{title}</h2>
        <button
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Confirm({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description,
  busy = false,
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <p>{description}</p>
      <div className="dialog-actions">
        <button className="button outline" onClick={onClose}>
          Keep it
        </button>
        <button className="button" disabled={busy} onClick={onConfirm}>
          {busy ? "Saving…" : "Confirm"}
        </button>
      </div>
    </Dialog>
  );
}
export function Toast() {
  const toast = useUI((state) => state.toast);
  const dismiss = useUI((state) => state.dismiss);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismiss, 4000);
    return () => clearTimeout(timer);
  }, [toast, dismiss]);
  return toast ? (
    <div className="toast" role="status">
      <Icon name="check" />
      {toast.message}
      <button
        aria-label="Dismiss notification"
        className="icon-button"
        onClick={dismiss}
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  ) : null;
}
export function Pagination({ page, total, onChange, pageSize = 8 }) {
  const count = Math.ceil(total / pageSize);
  return count > 1 ? (
    <nav className="pagination" aria-label="Pagination">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {count}
      </span>
      <button disabled={page === count} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  ) : null;
}
export class ErrorBoundary extends Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="container section">
        <ErrorState
          error={
            new Error(
              "An unexpected error interrupted the page. Reload to continue.",
            )
          }
          retry={() => window.location.reload()}
        />
      </div>
    ) : (
      this.props.children
    );
  }
}
