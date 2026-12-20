import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

const fallbackImage =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85";

export default function ProductCard({ product, index = 0 }) {
  const image = product.images?.[0] || fallbackImage;
  const identifier = product.slug || product._id;

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -50px 0px" }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.08, 0.24) }}
      whileHover={{ y: -4 }}
    >
      <Link
        className="product-card-image image-frame"
        to={`/products/${identifier}`}
        aria-label={`View ${product.name}`}
      >
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = fallbackImage;
          }}
        />
        <span className="product-card-arrow" aria-hidden="true">
          <ArrowUpRight size={17} strokeWidth={1.5} />
        </span>
        {product.isFeatured && <span className="image-label">Studio selection</span>}
      </Link>
      <div className="product-card-info">
        <div>
          <span className="eyebrow">{product.category}</span>
          <Link to={`/products/${identifier}`} className="product-card-title">
            {product.name}
          </Link>
        </div>
        <span className="product-price">
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 2,
          }).format(product.price)}
        </span>
      </div>
    </motion.article>
  );
}
