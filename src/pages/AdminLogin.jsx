import { useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import client from "../api/client.js";
import { getErrorMessage } from "../components/States.jsx";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (localStorage.getItem("rimora_token")) {
    return <Navigate to="/admin" replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await client.post("/auth/login", { email, password });
      if (!data.token) throw new Error("The server did not return an access token.");
      localStorage.setItem("rimora_token", data.token);
      navigate("/admin", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-login-page">
      <motion.section
        className="admin-login-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        <Link className="back-link" to="/"><ArrowLeft size={15} /> Back to the storefront</Link>
        <span className="admin-lock"><LockKeyhole size={18} strokeWidth={1.6} /></span>
        <span className="eyebrow">Rimora&apos;s Collection · Studio</span>
        <h1>Welcome <em>back.</em></h1>
        <p className="admin-login-intro">A quiet space to care for the collection.</p>
        <form className="checkout-form" onSubmit={submit}>
          <label className="form-field">
            <span>Email address</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button--dark checkout-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in…" : <>Enter the studio <ArrowRight size={15} /></>}
          </button>
        </form>
        <span className="admin-login-footnote">For authorised studio use only.</span>
      </motion.section>
    </main>
  );
}
