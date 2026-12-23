import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  Check,
  ChevronDown,
  LoaderCircle,
  LogOut,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import client from "../api/client.js";
import { getErrorMessage } from "../components/States.jsx";

const categories = ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories", "Custom"];
const sizes = ["XS", "S", "M", "L", "XL", "Custom"];
const statuses = ["Pending", "Confirmed", "Tailoring", "Shipped", "Delivered", "Cancelled"];
const emptyProduct = {
  name: "",
  slug: "",
  description: "",
  price: "",
  category: "Dresses",
  sizes: [],
  colorsText: "",
  imagesText: "",
  stock: "0",
  isFeatured: false,
};

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function dateLabel(value) {
  return value
    ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value))
    : "—";
}

function toFormProduct(product) {
  return {
    name: product.name || "",
    slug: product.slug || "",
    description: product.description || "",
    price: String(product.price ?? ""),
    category: product.category || "Dresses",
    sizes: product.sizes || [],
    colorsText: (product.colors || []).join(", "),
    imagesText: (product.images || []).join("\n"),
    stock: String(product.stock ?? 0),
    isFeatured: Boolean(product.isFeatured),
  };
}

function productPayload(form) {
  return {
    name: form.name.trim(),
    slug: form.slug.trim().toLowerCase(),
    description: form.description.trim(),
    price: Number(form.price),
    category: form.category,
    sizes: form.sizes,
    colors: form.colorsText.split(",").map((value) => value.trim()).filter(Boolean),
    images: form.imagesText.split(/[\n,]/).map((value) => value.trim()).filter(Boolean),
    stock: Number(form.stock),
    isFeatured: form.isFeatured,
  };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [busyOrder, setBusyOrder] = useState("");

  const clearSession = useCallback(() => {
    localStorage.removeItem("rimora_token");
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const handleRequestError = useCallback(
    (requestError) => {
      if (requestError?.response?.status === 401) {
        clearSession();
        return;
      }
      setError(getErrorMessage(requestError));
    },
    [clearSession],
  );

  const loadProducts = useCallback(async () => {
    const { data } = await client.get("/products");
    setProducts(Array.isArray(data) ? data : []);
  }, []);

  const loadOrders = useCallback(async () => {
    const { data } = await client.get("/orders");
    setOrders(Array.isArray(data) ? data : []);
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await Promise.all([loadProducts(), loadOrders()]);
    } catch (requestError) {
      handleRequestError(requestError);
    } finally {
      setLoading(false);
    }
  }, [handleRequestError, loadOrders, loadProducts]);

  useEffect(() => {
    if (!localStorage.getItem("rimora_token")) return;
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return products;
    return products.filter((product) =>
      [product.name, product.slug, product.category]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalized)),
    );
  }, [products, query]);

  if (!localStorage.getItem("rimora_token")) {
    return <Navigate to="/admin/login" replace />;
  }

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductForm(emptyProduct);
    setError("");
    setModalOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm(toFormProduct(product));
    setError("");
    setModalOpen(true);
  };

  const changeProductForm = (event) => {
    const { name, value, checked, type } = event.target;
    setProductForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleSize = (size) => {
    setProductForm((current) => ({
      ...current,
      sizes: current.sizes.includes(size)
        ? current.sizes.filter((item) => item !== size)
        : [...current.sizes, size],
    }));
  };

  const handleImageUpload = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("image", file);

  setUploadingImage(true);
  setError("");
  try {
    const { data } = await client.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    // Append the new Cloudinary URL to your existing imagesText textarea
    setProductForm((current) => ({
      ...current,
      imagesText: current.imagesText.trim()
        ? `${current.imagesText.trim()}\n${data.imageUrl}`
        : data.imageUrl,
    }));
    setNotice("Image uploaded to Cloudinary.");
  } catch (requestError) {
    handleRequestError(requestError);
  } finally {
    setUploadingImage(false);
    event.target.value = "";
  }
};

  const saveProduct = async (event) => {
    event.preventDefault();
    setSavingProduct(true);
    setError("");
    try {
      const payload = productPayload(productForm);
      if (editingProduct) {
        await client.put(`/products/${editingProduct._id}`, payload);
        setNotice("Product details have been saved.");
      } else {
        await client.post("/products", payload);
        setNotice("A new piece has joined the collection.");
      }
      setModalOpen(false);
      await loadProducts();
    } catch (requestError) {
      handleRequestError(requestError);
    } finally {
      setSavingProduct(false);
    }
  };

  const deleteProduct = async (product) => {
    const confirmed = window.confirm(`Remove "${product.name}" from the collection?`);
    if (!confirmed) return;
    setError("");
    try {
      await client.delete(`/products/${product._id}`);
      setProducts((current) => current.filter((item) => item._id !== product._id));
      setNotice("The piece was removed from the collection.");
    } catch (requestError) {
      handleRequestError(requestError);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    setBusyOrder(orderId);
    setError("");
    try {
      const { data } = await client.patch(`/orders/${orderId}/status`, { status });
      setOrders((current) => current.map((order) => order._id === orderId ? data : order));
      setNotice("Order status updated.");
    } catch (requestError) {
      handleRequestError(requestError);
    } finally {
      setBusyOrder("");
    }
  };

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Link className="admin-brand" to="/">
          <span className="admin-monogram">R</span>
          <span>Rimora&apos;s <em>Studio</em></span>
        </Link>
        <div className="admin-topbar-right">
          <span className="admin-live"><span /> Studio is live</span>
          <button className="admin-signout" type="button" onClick={clearSession}><LogOut size={15} /> Sign out</button>
        </div>
      </header>
      <div className="admin-content">
        <Link className="back-link admin-back" to="/"><ArrowLeft size={14} /> View storefront</Link>
        <div className="admin-page-heading">
          <div>
            <span className="eyebrow">The working collection</span>
            <h1>Good morning,<br /><em>studio.</em></h1>
          </div>
          <div className="admin-date">{dateLabel(new Date().toISOString())}<span>·</span> Studio dashboard</div>
        </div>

        <div className="admin-stats">
          <div className="admin-stat"><span className="eyebrow">Pieces in collection</span><strong>{products.length.toString().padStart(2, "0")}</strong><span>Across {categories.length} categories</span></div>
          <div className="admin-stat"><span className="eyebrow">Orders to care for</span><strong>{orders.filter((order) => !["Delivered", "Cancelled"].includes(order.status)).length.toString().padStart(2, "0")}</strong><span>Still in progress</span></div>
          <div className="admin-stat"><span className="eyebrow">Orders received</span><strong>{orders.length.toString().padStart(2, "0")}</strong><span>Since the beginning</span></div>
        </div>

        <div className="admin-workspace">
          <div className="admin-tabs" role="tablist" aria-label="Dashboard sections">
            <button type="button" role="tab" aria-selected={tab === "products"} className={tab === "products" ? "admin-tab admin-tab--active" : "admin-tab"} onClick={() => setTab("products")}>Products <span>{products.length}</span></button>
            <button type="button" role="tab" aria-selected={tab === "orders"} className={tab === "orders" ? "admin-tab admin-tab--active" : "admin-tab"} onClick={() => setTab("orders")}>Orders <span>{orders.length}</span></button>
          </div>

          {error && <div className="admin-alert" role="alert"><span>{error}</span><button type="button" aria-label="Dismiss error" onClick={() => setError("")}><X size={16} /></button></div>}
          {notice && <motion.div className="admin-notice" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}><Check size={15} /> {notice}</motion.div>}

          {loading ? (
            <div className="admin-loading"><LoaderCircle size={20} className="spin" /> Preparing the studio…</div>
          ) : tab === "products" ? (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div><span className="eyebrow">Every piece, in its place</span><h2>Product catalogue</h2></div>
                <button className="button button--dark admin-add-button" type="button" onClick={openNewProduct}><Plus size={15} /> Add a piece</button>
              </div>
              <div className="admin-list-toolbar">
                <label className="search-field admin-search"><Search size={15} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection" aria-label="Search products" /></label>
                <span>{filteredProducts.length} pieces</span>
              </div>
              {filteredProducts.length ? (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Piece</th><th>Category</th><th>Price</th><th>Stock</th><th>Feature</th><th><span className="sr-only">Actions</span></th></tr></thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr key={product._id}>
                          <td><div className="admin-product-cell"><img src={product.images?.[0] || "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=120&q=70"} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=120&q=70"; }} /><span><strong>{product.name}</strong><small>/{product.slug}</small></span></div></td>
                          <td>{product.category}</td>
                          <td>{money(product.price)}</td>
                          <td><span className={product.stock > 0 ? "stock-pill" : "stock-pill stock-pill--empty"}>{product.stock} in studio</span></td>
                          <td>{product.isFeatured ? <span className="feature-mark">Selected</span> : <span className="muted-cell">—</span>}</td>
                          <td><div className="table-actions"><button type="button" aria-label={`Edit ${product.name}`} onClick={() => openEditProduct(product)}><Pencil size={15} /></button><button type="button" aria-label={`Delete ${product.name}`} onClick={() => deleteProduct(product)}><Trash2 size={15} /></button></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-empty"><PackagePlus size={22} /><h3>No pieces to show.</h3><p>Add a piece or try another search.</p></div>
              )}
            </section>
          ) : (
            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div><span className="eyebrow">From the studio to their door</span><h2>Orders to care for</h2></div>
                <button className="icon-button admin-refresh" type="button" onClick={loadDashboard} aria-label="Refresh dashboard"><ArrowDown size={16} /></button>
              </div>
              {orders.length ? (
                <div className="admin-orders">
                  {orders.map((order) => (
                    <article className="admin-order" key={order._id}>
                      <div className="admin-order-summary">
                        <div><span className="eyebrow">Order · {order._id.slice(-8).toUpperCase()}</span><strong>{order.customerName}</strong><a href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a></div>
                        <div><span className="eyebrow">Received</span><strong>{dateLabel(order.createdAt)}</strong><span>{order.items?.length || 0} {order.items?.length === 1 ? "piece" : "pieces"} · {money(order.totalAmount)}</span></div>
                        <label className="status-select"><span className="sr-only">Update order status</span><select value={order.status} disabled={busyOrder === order._id} onChange={(event) => updateOrderStatus(order._id, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={13} /></label>
                      </div>
                      <div className="admin-order-items">
                        {order.items?.map((item, index) => (
                          <div key={`${item.name}-${index}`}><span>{item.quantity} × {item.name}</span><span>{item.size} · {item.color}</span><strong>{money(item.price * item.quantity)}</strong></div>
                        ))}
                      </div>
                      <div className="admin-order-address"><span className="eyebrow">Sending to</span><span>{order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}, {order.shippingAddress?.country}</span><a href={`tel:${order.customerPhone}`}>{order.customerPhone}</a></div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="admin-empty"><PackagePlus size={22} /><h3>A little quiet in the studio.</h3><p>New orders will find their way here.</p></div>
              )}
            </section>
          )}
        </div>
        <p className="admin-footnote">A thoughtful collection, cared for by hand. <span>RIMORA&apos;S STUDIO · 01</span></p>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <motion.section
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            <div className="modal-heading">
              <div><span className="eyebrow">{editingProduct ? "Refine the details" : "A new addition"}</span><h2 id="product-modal-title">{editingProduct ? "Edit this piece" : "Add a piece"}</h2></div>
              <button className="icon-button" type="button" aria-label="Close form" onClick={() => setModalOpen(false)}><X size={19} /></button>
            </div>
            <form className="product-form" onSubmit={saveProduct}>
              <div className="form-row">
                <label className="form-field"><span>Name</span><input name="name" value={productForm.name} onChange={changeProductForm} required maxLength={160} /></label>
                <label className="form-field"><span>Slug</span><input name="slug" value={productForm.slug} onChange={changeProductForm} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={180} /></label>
              </div>
              <label className="form-field"><span>Description</span><textarea name="description" rows="3" value={productForm.description} onChange={changeProductForm} required maxLength={5000} /></label>
              <div className="form-row form-row--three">
                <label className="form-field"><span>Price · USD</span><input type="number" name="price" value={productForm.price} onChange={changeProductForm} required min="0" step="0.01" /></label>
                <label className="form-field"><span>Category</span><select name="category" value={productForm.category} onChange={changeProductForm}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                <label className="form-field"><span>Stock</span><input type="number" name="stock" value={productForm.stock} onChange={changeProductForm} required min="0" step="1" /></label>
              </div>
              <fieldset className="size-fieldset"><legend>Available sizes</legend><div className="admin-size-options">{sizes.map((size) => <button type="button" key={size} className={productForm.sizes.includes(size) ? "size-option size-option--active" : "size-option"} aria-pressed={productForm.sizes.includes(size)} onClick={() => toggleSize(size)}>{size}</button>)}</div></fieldset>
              <label className="form-field"><span>Colours <small>Separate with commas</small></span><input name="colorsText" value={productForm.colorsText} onChange={changeProductForm} placeholder="Ivory, Sage" /></label>
              <label className="form-field">
              <span>Upload Image <small>Saves directly to Cloudinary</small></span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploadingImage}
              />
              {uploadingImage && (
                <small style={{ color: "var(--accent, #8c6d46)" }}>Uploading to Cloudinary…</small>
              )}
            </label>
              <label className="form-field"><span>Image URLs <small>One per line</small></span><textarea name="imagesText" rows="2" value={productForm.imagesText} onChange={changeProductForm} placeholder="https://…" /></label>
              <label className="admin-checkbox"><input type="checkbox" name="isFeatured" checked={productForm.isFeatured} onChange={changeProductForm} /><span>Feature in studio selection</span></label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <div className="modal-actions"><button className="text-button" type="button" onClick={() => setModalOpen(false)}>Cancel</button><button className="button button--dark" type="submit" disabled={savingProduct || uploadingImage}>{savingProduct ? "Saving…" : <>{editingProduct ? "Save changes" : "Add to collection"} <Check size={15} /></>}</button></div>
            </form>
          </motion.section>
        </div>
      )}
    </main>
  );
}
