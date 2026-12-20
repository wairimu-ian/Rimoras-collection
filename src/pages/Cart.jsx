import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import client from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import { getErrorMessage } from "../components/States.jsx";

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

const initialForm = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

export default function Cart() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const [form, setForm] = useState(initialForm);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const changeForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submitOrder = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const payload = {
      customerName: form.customerName.trim(),
      customerEmail: form.customerEmail.trim(),
      customerPhone: form.customerPhone.trim(),
      shippingAddress: {
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        country: form.country.trim(),
      },
      items: items.map((item) => ({
        productId: item.product._id,
        size: item.size,
        color: item.color || item.product.colors?.[0] || "Default",
        quantity: item.quantity,
      })),
    };

    try {
      const { data } = await client.post("/orders", payload);
      setOrder(data);
      clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (order) {
    return (
      <main className="page-main confirmation-page">
        <motion.div
          className="confirmation-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <span className="confirmation-icon"><Check size={22} strokeWidth={1.5} /></span>
          <span className="eyebrow">A little something to look forward to</span>
          <h1>Thank you,<br /><em>{order.customerName.split(" ")[0]}.</em></h1>
          <p>Your order is in good hands. We&apos;ll be in touch as it makes its way from our studio to you.</p>
          <div className="confirmation-details">
            <span>Order reference</span><strong>{order._id}</strong>
            <span>Order total</span><strong>{money(order.totalAmount)}</strong>
            <span>Current status</span><strong>{order.status}</strong>
          </div>
          <Link className="button button--dark" to="/shop">Continue exploring <ArrowRight size={15} /></Link>
        </motion.div>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="page-main empty-cart-page">
        <span className="eyebrow">A space for something special</span>
        <h1>Your bag is<br /><em>taking a breath.</em></h1>
        <p>It looks like you haven&apos;t found your next favourite just yet.</p>
        <Link className="button button--dark" to="/shop">Discover the collection <ArrowRight size={15} /></Link>
        <Link className="underlined-link" to="/">Return home</Link>
      </main>
    );
  }

  return (
    <main className="page-main cart-page">
      <Link className="back-link" to="/shop"><ArrowLeft size={15} /> Continue exploring</Link>
      <div className="cart-heading">
        <div><span className="eyebrow">Your considered choices</span><h1>Your bag<span className="cart-heading-count"> ({items.length})</span></h1></div>
        <span className="eyebrow">Complimentary shipping over $250</span>
      </div>
      <div className="cart-layout">
        <section className="cart-items" aria-label="Shopping bag">
          {items.map((item) => {
            const productId = item.product._id || item.product.id || item.product.slug;
            return (
              <article className="cart-item" key={`${productId}-${item.size}-${item.color || ""}`}>
                <Link to={`/products/${item.product.slug || productId}`} className="cart-item-image image-frame">
                  <img
                    src={item.product.images?.[0] || "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80"}
                    alt={item.product.name}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=500&q=80";
                    }}
                  />
                </Link>
                <div className="cart-item-info">
                  <span className="eyebrow">{item.product.category}</span>
                  <Link to={`/products/${item.product.slug || productId}`} className="cart-item-title">{item.product.name}</Link>
                  <span className="cart-item-option">Size: {item.size}{item.color ? ` · ${item.color}` : ""}</span>
                  <div className="cart-item-bottom">
                    <div className="quantity-control quantity-control--small">
                      <button type="button" aria-label={`Decrease ${item.product.name} quantity`} onClick={() => updateQuantity(productId, item.size, item.quantity - 1, item.color || "")}><Minus size={12} /></button>
                      <span>{item.quantity}</span>
                      <button type="button" aria-label={`Increase ${item.product.name} quantity`} onClick={() => updateQuantity(productId, item.size, item.quantity + 1, item.color || "")}><Plus size={12} /></button>
                    </div>
                    <button className="remove-item" type="button" onClick={() => removeFromCart(productId, item.size, item.color || "")}><Trash2 size={13} /> Remove</button>
                  </div>
                </div>
                <span className="cart-item-price">{money(item.product.price * item.quantity)}</span>
              </article>
            );
          })}
          <div className="cart-subtotal"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
          <p className="cart-shipping-note">Shipping and any applicable taxes are calculated after your order is placed.</p>
        </section>

        <aside className="checkout-panel">
          <span className="eyebrow">The final details</span>
          <h2>Where should we<br /><em>send your pieces?</em></h2>
          <form className="checkout-form" onSubmit={submitOrder}>
            <label className="form-field"><span>Full name</span><input name="customerName" value={form.customerName} onChange={changeForm} autoComplete="name" required maxLength={160} /></label>
            <div className="form-row">
              <label className="form-field"><span>Email address</span><input type="email" name="customerEmail" value={form.customerEmail} onChange={changeForm} autoComplete="email" required maxLength={254} /></label>
              <label className="form-field"><span>Phone</span><input type="tel" name="customerPhone" value={form.customerPhone} onChange={changeForm} autoComplete="tel" required maxLength={40} /></label>
            </div>
            <label className="form-field"><span>Street address</span><input name="street" value={form.street} onChange={changeForm} autoComplete="street-address" required maxLength={200} /></label>
            <div className="form-row">
              <label className="form-field"><span>City</span><input name="city" value={form.city} onChange={changeForm} autoComplete="address-level2" required maxLength={100} /></label>
              <label className="form-field"><span>State / region</span><input name="state" value={form.state} onChange={changeForm} autoComplete="address-level1" required maxLength={100} /></label>
            </div>
            <div className="form-row">
              <label className="form-field"><span>Postal code</span><input name="postalCode" value={form.postalCode} onChange={changeForm} autoComplete="postal-code" required maxLength={30} /></label>
              <label className="form-field"><span>Country</span><input name="country" value={form.country} onChange={changeForm} autoComplete="country-name" required maxLength={100} /></label>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="checkout-total"><span>Order subtotal</span><strong>{money(subtotal)}</strong></div>
            <button className="button button--dark checkout-submit" type="submit" disabled={submitting}>
              {submitting ? "Placing your order…" : <>Place your order <ArrowRight size={15} /></>}
            </button>
            <p className="checkout-fineprint">By placing your order, you agree to our studio&apos;s thoughtful approach to making and shipping.</p>
          </form>
        </aside>
      </div>
    </main>
  );
}
