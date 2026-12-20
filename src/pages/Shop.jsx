import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownUp, Search, X } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import client from "../api/client.js";
import ProductCard from "../components/ProductCard.jsx";
import { EmptyState, ErrorState, LoadingGrid, getErrorMessage } from "../components/States.jsx";

const categories = ["All pieces", "Dresses", "Tops", "Bottoms", "Outerwear", "Accessories", "Custom"];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All pieces";
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await client.get("/products");
      setProducts(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const requestedCategory = searchParams.get("category");
    if (requestedCategory && categories.includes(requestedCategory)) {
      setCategory(requestedCategory);
    }
  }, [searchParams]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory =
        category === "All pieces" || product.category === category;
      const matchesSearch =
        !query ||
        [product.name, product.category, product.description]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sort === "low") return Number(a.price) - Number(b.price);
      if (sort === "high") return Number(b.price) - Number(a.price);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [products, category, search, sort]);

  const selectCategory = (nextCategory) => {
    setCategory(nextCategory);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === "All pieces") nextParams.delete("category");
    else nextParams.set("category", nextCategory);
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <main className="page-main shop-page" id="collections">
      <section className="page-hero page-hero--shop">
        <div className="page-hero-topline">
          <span className="eyebrow">Rimora&apos;s Collection · 01</span>
          <span className="eyebrow">Designed to stay</span>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <h1>The art of<br /><em>getting dressed.</em></h1>
          <p>A considered collection of pieces for the everyday and in-between.</p>
        </motion.div>
        <span className="shop-hero-mark">RC—01</span>
      </section>

      <section className="shop-controls" aria-label="Filter products">
        <div className="category-tabs" role="tablist" aria-label="Categories">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={category === item}
              className={`category-tab ${category === item ? "category-tab--active" : ""}`}
              onClick={() => selectCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="shop-filter-row">
          <label className="search-field">
            <Search size={16} strokeWidth={1.6} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find a piece"
              aria-label="Search products"
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>
                <X size={14} />
              </button>
            )}
          </label>
          <label className="sort-field">
            <ArrowDownUp size={15} strokeWidth={1.6} />
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
              <option value="newest">Newest</option>
              <option value="low">Price: Low to high</option>
              <option value="high">Price: High to low</option>
            </select>
          </label>
          <span className="results-count">
            {loading ? "—" : `${visibleProducts.length} ${visibleProducts.length === 1 ? "piece" : "pieces"}`}
          </span>
        </div>
      </section>

      {loading ? (
        <section className="shop-results"><LoadingGrid count={8} /></section>
      ) : error ? (
        <section className="shop-results"><ErrorState message={error} onRetry={loadProducts} /></section>
      ) : visibleProducts.length ? (
        <section className="product-grid shop-grid" aria-live="polite">
          {visibleProducts.map((product, index) => (
            <ProductCard key={product._id || product.slug} product={product} index={index} />
          ))}
        </section>
      ) : (
        <section className="shop-results">
          <EmptyState
            title="No pieces match just yet."
            message="Try another search or choose a different category."
            action="See all pieces"
            to="/shop"
          />
        </section>
      )}
    </main>
  );
}
