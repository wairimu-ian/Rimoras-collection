import { ArrowRight, RefreshCw } from "lucide-react";

export function LoadingGrid({ count = 4 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card" key={index} aria-hidden="true">
          <div className="skeleton skeleton-image" />
          <div className="skeleton skeleton-line skeleton-line--short" />
          <div className="skeleton skeleton-line" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card">
      <span className="eyebrow">A small pause</span>
      <h3>We couldn&apos;t reach the collection.</h3>
      <p>{message || "Please check your connection and try again."}</p>
      {onRetry && (
        <button className="text-button" type="button" onClick={onRetry}>
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message, action, to = "/shop" }) {
  return (
    <div className="state-card">
      <span className="eyebrow">Nothing here just yet</span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action && (
        <a className="text-button" href={to}>
          {action} <ArrowRight size={15} />
        </a>
      )}
    </div>
  );
}

export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something unexpected happened. Please try again."
  );
}
