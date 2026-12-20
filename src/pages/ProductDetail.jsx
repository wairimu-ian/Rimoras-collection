import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import client from "../api/client.js";
import { useCart } from "../context/CartContext.jsx";
import { ErrorState, getErrorMessage } from "../components/States.jsx";

const fallbackImage =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85";

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    client
      .get(`/products/${encodeURIComponent(id)}`)
      .then(({ data }) => {
        if (!active) return;
        setProduct(data);
        setSelectedSize(data.sizes?.[0] || "Custom");
        setSelectedColor(data.colors?.[0] || "Default");
        setActiveImage(0);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!added) return undefined;
    const timeout = window.setTimeout(() => setAdded(false), 2400);
    return () => window.clearTimeout(timeout);
  }, [added]);

  if (loading) {
    return (
      <main className="page-main detail-page">
        <div className="detail-loading"><div className="skeleton detail-loading-image" /><div className="skeleton detail-loading-copy" /></div>
      </main>
    );
  }
  if (error || !product) {
    return (
      <main className="page-main detail-page">
        <ErrorState message={error || "This piece could not be found."} />
        <Link className="underlined-link" to="/shop"><ArrowLeft size={14} /> Back to the collection</Link>
      </main>
    );
  }

  const images = product.images?.length ? product.images : [fallbackImage];
  const availableSizes = product.sizes?.length ? product.sizes : ["Custom"];
  const availableColors = product.colors?.length ? product.colors : ["Default"];
  const inStock = Number(product.stock) > 0;

  const handleAdd = () => {
    addToCart(product, selectedSize, quantity, selectedColor);
    setAdded(true);
  };

  return (
    <main className="page-main detail-page">
      <Link className="back-link" to="/shop"><ArrowLeft size={15} /> Back to collection</Link>
      <div className="detail-layout">
        <div className="detail-gallery">
          <motion.div
            className="detail-main-image image-frame"
            key={images[activeImage]}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            <img
              src={images[activeImage]}
              alt={`${product.name} — view ${activeImage + 1}`}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = fallbackImage;
              }}
            />
            {product.isFeatured && <span className="image-label">Studio selection</span>}
          </motion.div>
          {images.length > 1 && (
            <div className="detail-thumbnails">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={`detail-thumbnail ${activeImage === index ? "detail-thumbnail--active" : ""}`}
                  aria-label={`View image ${index + 1}`}
                  onClick={() => setActiveImage(index)}
                >
                  <img
                    src={image}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = fallbackImage;
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <motion.div
          className="detail-info"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
        >
          <span className="eyebrow">{product.category} · Rimora&apos;s Collection</span>
          <h1>{product.name}</h1>
          <span className="detail-price">{money(product.price)}</span>
          <p className="detail-description">{product.description}</p>

          <div className="selector-group">
            <div className="selector-heading"><span>Size</span><span className="selector-note">Choose your usual fit</span></div>
            <div className="size-options">
              {availableSizes.map((size) => (
                <button
                  type="button"
                  key={size}
                  className={`size-option ${selectedSize === size ? "size-option--active" : ""}`}
                  aria-pressed={selectedSize === size}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="selector-group">
            <div className="selector-heading"><span>Colour</span><span className="selector-note">{selectedColor}</span></div>
            <div className="color-options">
              {availableColors.map((color) => (
                <button
                  type="button"
                  key={color}
                  className={`color-option ${selectedColor === color ? "color-option--active" : ""}`}
                  aria-pressed={selectedColor === color}
                  onClick={() => setSelectedColor(color)}
                >
                  <span className={`color-swatch swatch-${color.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} />
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="detail-buy-row">
            <div className="quantity-control" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={14} /></button>
              <span>{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(Math.max(1, Number(product.stock) || 99), value + 1))}><Plus size={14} /></button>
            </div>
            <button className="button button--dark add-button" type="button" disabled={!inStock} onClick={handleAdd}>
              {added ? <><Check size={16} /> Added to your bag</> : <><ShoppingBag size={16} /> {inStock ? "Add to bag" : "Sold out"}</>}
            </button>
          </div>
          <div className={`stock-note ${inStock ? "" : "stock-note--out"}`}>
            <span className="stock-dot" /> {inStock ? "In the studio · Ready to ship" : "Currently unavailable"}
          </div>
          <div className="detail-assurance">
            <span>Thoughtful design, made to last.</span>
            <span>Complimentary shipping over $250</span>
            <span>Questions? <a href="mailto:hello@rimorascollection.com">We&apos;re here to help <ArrowRight size={12} /></a></span>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
