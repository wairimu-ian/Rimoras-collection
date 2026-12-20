import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, ShoppingBag, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { useCart } from "../context/CartContext.jsx";

const links = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Collections", to: "/shop#collections" },
  { label: "About", to: "/#about" },
];

export default function Navbar() {
  const { itemCount } = useCart();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={`site-header ${scrolled ? "site-header--scrolled" : ""}`}
    >
      <div className="topline">
        <span>Independent design · Made with intention</span>
        <span>Complimentary shipping on orders over $250</span>
      </div>
      <nav className="nav-shell" aria-label="Main navigation">
        <button
          className="icon-button mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div className={`nav-links ${menuOpen ? "nav-links--open" : ""}`}>
          {links.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                `nav-link ${isActive && link.to !== "/#about" ? "nav-link--active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
        <Link className="wordmark" to="/" aria-label="Rimora's Collection home">
          <span>RIMORA&apos;S</span>
          <span>COLLECTION</span>
        </Link>
        <div className="nav-actions">
          <Link className="journal-link" to="/shop">
            Discover <ArrowUpRight size={13} strokeWidth={1.6} />
          </Link>
          <Link
            className="bag-link"
            to="/cart"
            aria-label={`Shopping bag, ${itemCount} items`}
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span>Bag</span>
            <motion.span
              key={itemCount}
              initial={{ scale: 0.7, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bag-count"
            >
              {itemCount}
            </motion.span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
