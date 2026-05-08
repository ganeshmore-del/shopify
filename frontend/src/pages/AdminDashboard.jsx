import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { products as initialProducts } from "../data/products";
import {
  FaBox,
  FaUsers,
  FaHeart,
  FaShoppingCart,
  FaFire,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSignOutAlt,
  FaTachometerAlt,
  FaChartBar,
  FaTimes,
  FaSave,
} from "react-icons/fa";

// ---- Mock analytics data ----
const mockAnalytics = {
  wishlistCounts: {
    1: 24,
    2: 18,
    3: 31,
    4: 12,
    5: 9,
    6: 15,
    7: 22,
    8: 8,
    9: 5,
    10: 19,
    11: 27,
    12: 11,
  },
  orderCounts: {
    1: 45,
    2: 38,
    3: 62,
    4: 29,
    5: 17,
    6: 33,
    7: 41,
    8: 14,
    9: 11,
    10: 36,
    11: 53,
    12: 22,
  },
  cartCounts: {
    1: 37,
    2: 29,
    3: 48,
    4: 21,
    5: 13,
    6: 25,
    7: 34,
    8: 10,
    9: 8,
    10: 28,
    11: 44,
    12: 16,
  },
};

// ---- Stat Card Component ----
function StatCard({ icon, label, value, color }) {
  return (
    <div
      className={`bg-bg-darker border border-border-color rounded-2xl p-6 flex items-center gap-4`}
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-text-muted text-sm">{label}</p>
        <p className="text-text-light text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}

// ---- Product Form Modal ----
function ProductModal({ product, onSave, onClose }) {
  const [form, setForm] = useState(
    product || { title: "", price: "", img: "", category: "Electronics" },
  );
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!form.title || !form.price || !form.img) {
      setError("Title, price and image URL are required");
      return;
    }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-bg-darker border border-border-color rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-text-light text-xl font-bold">
            {product ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-light"
          >
            <FaTimes />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-text-muted text-sm mb-1">
              Product Title
            </label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Premium Wireless Headphones"
              className="w-full px-4 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary transition-all"
            />
          </div>
          <div>
            <label className="block text-text-muted text-sm mb-1">Price</label>
            <input
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="e.g. ₹2,999"
              className="w-full px-4 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary transition-all"
            />
          </div>
          <div>
            <label className="block text-text-muted text-sm mb-1">
              Image URL
            </label>
            <input
              value={form.img}
              onChange={(e) => setForm({ ...form, img: e.target.value })}
              placeholder="https://..."
              className="w-full px-4 py-3 bg-white/5 border border-border-color rounded-xl text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary transition-all"
            />
          </div>
          <div>
            <label className="block text-text-muted text-sm mb-1">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-3 bg-bg-darker border border-border-color rounded-xl text-text-light focus:outline-none focus:border-primary transition-all"
            >
              <option>Electronics</option>
              <option>Clothing</option>
              <option>Home & Kitchen</option>
              <option>Books</option>
              <option>Sports</option>
            </select>
          </div>
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-border-color text-text-muted rounded-xl hover:border-text-muted transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/80 transition-all flex items-center justify-center gap-2"
          >
            <FaSave /> Save
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Main Admin Dashboard ----
export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Redirect if not admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 text-xl font-bold mb-4">Access Denied</p>
          <p className="text-text-muted mb-6">
            You must be an admin to view this page.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 bg-primary text-white rounded-xl"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const [products, setProducts] = useState(initialProducts);
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | products
  const [modal, setModal] = useState(null); // null | { mode: "add"/"edit", product }
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // --- Dashboard stats ---
  const totalWishlist = Object.values(mockAnalytics.wishlistCounts).reduce(
    (a, b) => a + b,
    0,
  );
  const totalOrders = Object.values(mockAnalytics.orderCounts).reduce(
    (a, b) => a + b,
    0,
  );
  const totalCart = Object.values(mockAnalytics.cartCounts).reduce(
    (a, b) => a + b,
    0,
  );

  // Top products by orders
  const topProducts = [...products]
    .map((p) => ({
      ...p,
      orders: mockAnalytics.orderCounts[p.id] || 0,
      wishlistCount: mockAnalytics.wishlistCounts[p.id] || 0,
    }))
    .sort((a, b) => b.orders - a.orders)
    .slice(0, 5);

  // --- CRUD Handlers ---
  const handleSave = (form) => {
    if (modal.mode === "add") {
      const newProduct = { ...form, id: Date.now() };
      setProducts((prev) => [...prev, newProduct]);
    } else {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === modal.product.id ? { ...modal.product, ...form } : p,
        ),
      );
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirm(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Bar chart helper — renders a simple CSS bar
  const maxOrders = Math.max(
    ...products.map((p) => mockAnalytics.orderCounts[p.id] || 0),
  );

  return (
    <div className="min-h-screen bg-bg-main flex">
      {/* Sidebar */}
      <aside className="w-64 bg-bg-darker border-r border-border-color flex flex-col">
        <div className="p-6 border-b border-border-color">
          <p className="text-primary-light font-bold text-lg">Admin Panel</p>
          <p className="text-text-muted text-sm mt-1">{user.name}</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${activeTab === "dashboard" ? "bg-primary/20 text-primary-light" : "text-text-muted hover:bg-white/5"}`}
          >
            <FaTachometerAlt /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${activeTab === "products" ? "bg-primary/20 text-primary-light" : "text-text-muted hover:bg-white/5"}`}
          >
            <FaBox /> Products
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${activeTab === "analytics" ? "bg-primary/20 text-primary-light" : "text-text-muted hover:bg-white/5"}`}
          >
            <FaChartBar /> Analytics
          </button>
        </nav>
        <div className="p-4 border-t border-border-color">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-8">
        {/* ---- DASHBOARD TAB ---- */}
        {activeTab === "dashboard" && (
          <div>
            <h1 className="text-text-light text-2xl font-bold mb-6">
              Dashboard Overview
            </h1>

            {/* Stat cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={<FaBox className="text-blue-400" />}
                label="Total Products"
                value={products.length}
                color="bg-blue-500/20"
              />
              <StatCard
                icon={<FaHeart className="text-pink-400" />}
                label="Total Wishlists"
                value={totalWishlist}
                color="bg-pink-500/20"
              />
              <StatCard
                icon={<FaShoppingCart className="text-green-400" />}
                label="Total Carts"
                value={totalCart}
                color="bg-green-500/20"
              />
              <StatCard
                icon={<FaFire className="text-orange-400" />}
                label="Total Orders"
                value={totalOrders}
                color="bg-orange-500/20"
              />
            </div>

            {/* Top products table */}
            <div className="bg-bg-darker border border-border-color rounded-2xl p-6 mb-8">
              <h2 className="text-text-light font-bold text-lg mb-4 flex items-center gap-2">
                <FaFire className="text-orange-400" /> Most Ordered Products
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-text-muted border-b border-border-color">
                      <th className="text-left py-3 pr-4">#</th>
                      <th className="text-left py-3 pr-4">Product</th>
                      <th className="text-left py-3 pr-4">Category</th>
                      <th className="text-right py-3 pr-4">Orders</th>
                      <th className="text-right py-3">Wishlist</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((p, i) => (
                      <tr
                        key={p.id}
                        className="border-b border-border-color/50 hover:bg-white/5 transition-colors"
                      >
                        <td className="py-3 pr-4 text-text-muted">{i + 1}</td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.img}
                              alt={p.title}
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                            <span className="text-text-light font-medium">
                              {p.title}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-text-muted">
                          {p.category}
                        </td>
                        <td className="py-3 pr-4 text-right">
                          <span className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-full font-semibold">
                            {p.orders}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <span className="bg-pink-500/20 text-pink-400 px-3 py-1 rounded-full font-semibold">
                            {p.wishlistCount}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ---- PRODUCTS TAB ---- */}
        {activeTab === "products" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-text-light text-2xl font-bold">
                Manage Products
              </h1>
              <button
                onClick={() => setModal({ mode: "add", product: null })}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-semibold hover:bg-primary/80 transition-all"
              >
                <FaPlus /> Add Product
              </button>
            </div>

            <div className="bg-bg-darker border border-border-color rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-border-color">
                    <tr className="text-text-muted">
                      <th className="text-left px-6 py-4">Product</th>
                      <th className="text-left px-6 py-4">Category</th>
                      <th className="text-left px-6 py-4">Price</th>
                      <th className="text-right px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-border-color/50 hover:bg-white/5 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.img}
                              alt={p.title}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                            <span className="text-text-light font-medium">
                              {p.title}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="bg-primary/20 text-primary-light px-3 py-1 rounded-full text-xs font-semibold">
                            {p.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-text-light font-semibold">
                          {p.price}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() =>
                                setModal({ mode: "edit", product: p })
                              }
                              className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-all"
                              title="Edit"
                            >
                              <FaEdit />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(p.id)}
                              className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
                              title="Delete"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ---- ANALYTICS TAB ---- */}
        {activeTab === "analytics" && (
          <div>
            <h1 className="text-text-light text-2xl font-bold mb-6">
              Product Analytics
            </h1>

            {/* Demand chart (simple CSS bars) */}
            <div className="bg-bg-darker border border-border-color rounded-2xl p-6 mb-6">
              <h2 className="text-text-light font-bold text-lg mb-6 flex items-center gap-2">
                <FaChartBar className="text-primary-light" /> Orders vs Wishlist
                per Product
              </h2>
              <div className="space-y-4">
                {products.map((p) => {
                  const orders = mockAnalytics.orderCounts[p.id] || 0;
                  const wishlist = mockAnalytics.wishlistCounts[p.id] || 0;
                  const cart = mockAnalytics.cartCounts[p.id] || 0;
                  return (
                    <div key={p.id} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-text-light text-sm font-medium truncate max-w-[180px]">
                          {p.title}
                        </span>
                        <div className="flex gap-3 text-xs text-text-muted">
                          <span className="text-orange-400">
                            Orders: {orders}
                          </span>
                          <span className="text-pink-400">WL: {wishlist}</span>
                          <span className="text-green-400">Cart: {cart}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 h-3">
                        <div
                          className="rounded-full bg-orange-500/70 transition-all"
                          style={{ width: `${(orders / maxOrders) * 60}%` }}
                          title={`Orders: ${orders}`}
                        ></div>
                        <div
                          className="rounded-full bg-pink-500/70 transition-all"
                          style={{ width: `${(wishlist / maxOrders) * 60}%` }}
                          title={`Wishlist: ${wishlist}`}
                        ></div>
                        <div
                          className="rounded-full bg-green-500/70 transition-all"
                          style={{ width: `${(cart / maxOrders) * 60}%` }}
                          title={`Cart: ${cart}`}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-4 mt-6 text-xs text-text-muted">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-orange-500/70 inline-block"></span>{" "}
                  Orders
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-pink-500/70 inline-block"></span>{" "}
                  Wishlist
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full bg-green-500/70 inline-block"></span>{" "}
                  Cart
                </span>
              </div>
            </div>

            {/* Wishlist table */}
            <div className="bg-bg-darker border border-border-color rounded-2xl p-6">
              <h2 className="text-text-light font-bold text-lg mb-4 flex items-center gap-2">
                <FaHeart className="text-pink-400" /> Wishlist Demand (High to
                Low)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...products]
                  .map((p) => ({
                    ...p,
                    wl: mockAnalytics.wishlistCounts[p.id] || 0,
                  }))
                  .sort((a, b) => b.wl - a.wl)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 bg-white/5 rounded-xl p-3"
                    >
                      <img
                        src={p.img}
                        alt={p.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-text-light text-sm font-medium truncate">
                          {p.title}
                        </p>
                        <p className="text-text-muted text-xs">{p.category}</p>
                      </div>
                      <span className="bg-pink-500/20 text-pink-400 px-3 py-1 rounded-full text-sm font-bold shrink-0">
                        {p.wl}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Product Modal */}
      {modal && (
        <ProductModal
          product={modal.product}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-bg-darker border border-border-color rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center">
            <div className="w-14 h-14 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FaTrash className="text-red-400 text-xl" />
            </div>
            <h2 className="text-text-light font-bold text-lg mb-2">
              Delete Product?
            </h2>
            <p className="text-text-muted text-sm mb-6">
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 border border-border-color text-text-muted rounded-xl hover:border-text-muted transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
