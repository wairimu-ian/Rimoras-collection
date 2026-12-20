import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import client from "../api/client.js";
import ProductCard from "../components/ProductCard.jsx";
import { ErrorState, LoadingGrid, getErrorMessage } from "../components/States.jsx";

const heroImage =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=90";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await client.get("/products", {
        params: { featured: true },
      });
      setProducts(Array.isArray(data) ? data.slice(0, 4) : []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <main>
      <section className="hero">
        <img className="hero-image" src={heroImage} alt="A quiet moment in a sculptural, understated look" />
        <div className="hero-shade" />
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.2, 0.7, 0.25, 1] }}
        >
          <span className="hero-kicker">
            <span className="fine-rule" /> The considered wardrobe · Vol. 01
          </span>
          <h1>
            A quieter
            <br />
            kind of <em>beautiful.</em>
          </h1>
          <p>
            Thoughtful silhouettes. Natural textures.
            <br className="desktop-break" /> Pieces made for a life well lived.
          </p>
          <Link className="button button--light" to="/shop">
            Shop the collection <ArrowRight size={15} />
          </Link>
        </motion.div>
        <div className="hero-bottom">
          <span>Designed in the studio · Made for everywhere</span>
          <a href="#featured" aria-label="Scroll to featured collection">
            <ArrowDown size={16} strokeWidth={1.5} />
          </a>
          <span>01 — 04</span>
        </div>
        <span className="hero-vertical-note">RIMORA&apos;S COLLECTION / EST. MMXXIV</span>
      </section>

      <section className="intro-strip">
        <span className="eyebrow">A study in the everyday</span>
        <p>
          Fewer things, better chosen. A collection of enduring forms, made to
          become <em>your own.</em>
        </p>
        <Link to="/#about" className="underlined-link">
          Our point of view <ArrowUpRight size={14} />
        </Link>
      </section>

      <section className="section featured-section" id="featured">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Selected for you · 01</span>
            <h2>Pieces to <em>keep.</em></h2>
          </div>
          <Link className="underlined-link" to="/shop">
            View the collection <ArrowUpRight size={14} />
          </Link>
        </div>
        {loading ? (
          <LoadingGrid />
        ) : error ? (
          <ErrorState message={error} onRetry={loadProducts} />
        ) : products.length ? (
          <div className="product-grid">
            {products.map((product, index) => (
              <ProductCard key={product._id || product.slug} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="state-card state-card--compact">
            <span className="eyebrow">A collection in the making</span>
            <h3>Something considered is on its way.</h3>
            <p>Our next studio selection will be here soon.</p>
            <Link className="text-button" to="/shop">
              Explore all pieces <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      <section className="story-section" id="about">
        <div className="story-image-wrap">
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85"
            alt="A thoughtful wardrobe in soft natural light"
            loading="lazy"
          />
          <span className="story-image-caption">The everyday, considered.</span>
        </div>
        <motion.div
          className="story-copy"
          initial={{ opacity: 0, x: 28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
        >
          <span className="eyebrow">The Rimora&apos;s perspective</span>
          <h2>Made slowly.<br />Worn <em>often.</em></h2>
          <p>
            We believe the best things don&apos;t need to shout. They feel right
            from the first wear, grow more familiar with time, and find their way
            into the stories you tell.
          </p>
          <p>
            Each piece begins with a simple question: will you want to keep it?
            Our answer shapes everything that follows.
          </p>
          <Link to="/shop" className="underlined-link">
            Discover our design philosophy <ArrowUpRight size={14} />
          </Link>
          <span className="story-signature">With intention, always.</span>
        </motion.div>
      </section>

      <section className="closing-note">
        <span className="eyebrow">Find your own way</span>
        <p>Considered pieces for<br /><em>the life you make.</em></p>
        <Link className="button button--dark" to="/shop">
          Enter the collection <ArrowRight size={15} />
        </Link>
      </section>
    </main>
  );
}
