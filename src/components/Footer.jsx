import { ArrowUpRight, Instagram, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="footer-wordmark" to="/">
            RIMORA&apos;S <span>COLLECTION</span>
          </Link>
          <p>
            Considered pieces for the way you live. Designed with care, made to
            be kept.
          </p>
          <a
            className="social-link"
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
          >
            <Instagram size={16} /> <span>Follow our journal</span>
            <ArrowUpRight size={13} />
          </a>
        </div>
        <div className="footer-column">
          <span className="footer-label">Explore</span>
          <Link to="/shop">Shop all</Link>
          <Link to="/shop#collections">New collection</Link>
          <Link to="/#about">Our story</Link>
          <Link to="/track">Track Order</Link>
        </div>
        <div className="footer-column">
          <span className="footer-label">Get in touch</span>
          <a href="mailto:hello@rimorascollection.com">Email us</a>
          <a href="mailto:hello@rimorascollection.com?subject=Order%20enquiry">
            Order enquiries
          </a>
          <Link to="/admin/login">Studio access</Link>
        </div>
        <div className="footer-note">
          <span className="footer-label">A note from the studio</span>
          <p>
            Thoughtful design doesn&apos;t ask for attention. It earns a place in
            your life.
          </p>
          <a href="mailto:hello@rimorascollection.com">
            <Mail size={14} /> hello@rimorascollection.com
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Rimora&apos;s Collection</span>
        <span>Designed to stay.</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
