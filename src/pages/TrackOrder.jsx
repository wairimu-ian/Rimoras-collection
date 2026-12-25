import { useState } from "react";
import { Check, CircleX, PackageCheck, Search } from "lucide-react";
import { motion } from "motion/react";
import client from "../api/client.js";
import { getErrorMessage } from "../components/States.jsx";

const orderStatuses = ["Pending", "Confirmed", "Tailoring", "Shipped", "Delivered"];

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function dateLabel(value) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
  }).format(new Date(value));
}

export default function TrackOrder() {
  const [form, setForm] = useState({ orderId: "", email: "" });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const changeForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const trackOrder = async (event) => {
    event.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);

    try {
      const { data } = await client.get("/orders/track", {
        params: {
          orderId: form.orderId.trim(),
          email: form.email.trim(),
        },
      });
      setOrder(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const currentStatusIndex = orderStatuses.indexOf(order?.status);

  return (
    <main className="page-main track-page">
      <header className="track-heading">
        <span className="eyebrow">A little closer to home</span>
        <h1>Follow your <em>order.</em></h1>
        <p>Enter your order reference and email to see how it&apos;s making its way to you.</p>
      </header>

      <div className={`track-content${order ? " track-content--result" : ""}`}>
        <section className="track-form-panel" aria-labelledby="track-form-title">
          <span className="eyebrow">Your order details</span>
          <h2 id="track-form-title">Find your order</h2>
          <form className="checkout-form" onSubmit={trackOrder}>
            <label className="form-field">
              <span>Order ID</span>
              <input
                name="orderId"
                value={form.orderId}
                onChange={changeForm}
                placeholder="Full ID or 8-character code"
                autoComplete="off"
                required
              />
            </label>
            <label className="form-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={changeForm}
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--dark checkout-submit" type="submit" disabled={loading}>
              {loading ? "Looking for your order…" : <>Track order <Search size={14} /></>}
            </button>
          </form>
        </section>

        {order && (
          <motion.section
            className="track-result"
            aria-label={`Order ${order.orderCode} details`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="track-result-heading">
              <div>
                <span className="eyebrow">Order · {order.orderCode}</span>
                <h2>{order.status === "Cancelled" ? "Order cancelled" : "On its way, in good time."}</h2>
              </div>
              {order.status === "Cancelled" ? (
                <span className="track-cancelled-mark" aria-label="Cancelled"><CircleX size={22} /></span>
              ) : (
                <span className="track-order-mark" aria-hidden="true"><PackageCheck size={22} /></span>
              )}
            </div>

            <div className="track-summary">
              <div><span>Date placed</span><strong>{dateLabel(order.createdAt)}</strong></div>
              <div><span>Order total</span><strong>{money(order.totalAmount)}</strong></div>
              <div><span>Sending to</span><strong>{[order.shippingAddress?.city, order.shippingAddress?.country].filter(Boolean).join(", ")}</strong></div>
            </div>

            {order.status === "Cancelled" ? (
              <div className="track-cancelled" role="status">
                <CircleX size={16} />
                <span>This order has been cancelled. Please contact us if you need a hand.</span>
              </div>
            ) : (
              <ol className="track-timeline" aria-label="Order status">
                {orderStatuses.map((status, index) => {
                  const complete = index < currentStatusIndex;
                  const current = index === currentStatusIndex;
                  return (
                    <li
                      className={`track-step${complete ? " track-step--complete" : ""}${current ? " track-step--current" : ""}`}
                      key={status}
                      aria-current={current ? "step" : undefined}
                    >
                      <span className="track-step-mark">{complete ? <Check size={13} /> : index + 1}</span>
                      <span>{status}</span>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="track-items">
              <span className="eyebrow">Pieces in your order</span>
              {order.items.map((item, index) => (
                <article className="track-item" key={`${item.name}-${item.size}-${item.color}-${index}`}>
                  <div className="track-item-description">
                    <strong>{item.name}</strong>
                    <span>Size {item.size} · {item.color} · Qty {item.quantity}</span>
                  </div>
                  <span>{money(item.price)}</span>
                </article>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </main>
  );
}
