import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  FaCartPlus,
  FaHeart,
  FaRegHeart,
  FaTruck,
  FaUndo,
  FaShieldAlt,
  FaShoppingCart,
  FaTrash,
  FaExclamationTriangle,
  FaEdit,
} from "react-icons/fa";
import { products as defaultProducts } from "../data/products";
import { useCart } from "../context/CartContext";
import EditProductModal from "../components/EditProductModal";
import { useAuth } from "../context/AuthContext";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, showToast } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Custom products added via "Add Product"
  const [customProducts, setCustomProducts] = useState(() => {
    const saved = localStorage.getItem("customProducts");
    return saved ? JSON.parse(saved) : [];
  });

  // Edits applied to default (built-in) products — stored as { [id]: {title, price, img, category} }
  const [editedProducts, setEditedProducts] = useState(() => {
    const saved = localStorage.getItem("editedProducts");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("customProducts", JSON.stringify(customProducts));
  }, [customProducts]);

  useEffect(() => {
    localStorage.setItem("editedProducts", JSON.stringify(editedProducts));
  }, [editedProducts]);

  // Merge: apply any edits on top of default products, then append custom
  const allProducts = [
    ...defaultProducts.map((p) =>
      editedProducts[p.id] ? { ...p, ...editedProducts[p.id] } : p,
    ),
    ...customProducts,
  ];

  const product = allProducts.find((p) => p.id === Number(id));
  const isCustomProduct =
    product && !defaultProducts.find((p) => p.id === product.id);

  const handleDeleteProduct = () => {
    if (!isCustomProduct) return;
    setCustomProducts((prev) => prev.filter((p) => p.id !== product.id));
    showToast(`${product.title} deleted successfully!`, "success");
    setShowDeleteModal(false);
    navigate("/products");
  };

  const handleUpdateProduct = (updatedProduct) => {
    if (isCustomProduct) {
      // Update the entry inside customProducts
      setCustomProducts((prev) =>
        prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)),
      );
    } else {
      // Store override for this default product id
      setEditedProducts((prev) => ({
        ...prev,
        [updatedProduct.id]: {
          title: updatedProduct.title,
          price: updatedProduct.price,
          img: updatedProduct.img,
          category: updatedProduct.category,
        },
      }));
    }
    showToast(`${updatedProduct.title} updated successfully!`, "success");
  };

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-text-light mb-4">
          Product not found
        </h2>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg transition-all"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);
  const isEdited = !isCustomProduct && !!editedProducts[product.id];

  return (
    <div className="container mx-auto px-4 py-8">
      <nav className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <ol className="flex items-center gap-2 text-sm">
          <li>
            <Link to="/" className="text-primary-light hover:underline">
              Home
            </Link>
          </li>
          <li className="text-text-muted">/</li>
          <li>
            <Link to="/products" className="text-primary-light hover:underline">
              Products
            </Link>
          </li>
          <li className="text-text-muted">/</li>
          <li className="text-text-muted">{product.title}</li>
        </ol>

        {/* Admin action buttons — only visible to admin */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-2 bg-primary/10 border border-primary text-primary-light px-4 py-2 rounded-lg hover:bg-primary hover:text-white transition-all text-sm font-medium"
            >
              <FaEdit /> Edit Product
            </button>

            {isCustomProduct && (
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center gap-2 bg-red-500/10 border border-red-500 text-red-500 px-4 py-2 rounded-lg hover:bg-red-500 hover:text-white transition-all text-sm font-medium"
              >
                <FaTrash /> Delete Product
              </button>
            )}
          </div>
        )}
      </nav>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-[#1e1e1e] rounded-xl p-6 border border-border-color relative">
          {isCustomProduct && (
            <span className="absolute top-4 left-4 bg-primary text-white text-xs px-3 py-1 rounded-full font-medium">
              Custom Product
            </span>
          )}
          {isEdited && (
            <span className="absolute top-4 left-4 bg-yellow-500 text-black text-xs px-3 py-1 rounded-full font-medium">
              Edited
            </span>
          )}
          <img
            src={product.img}
            alt={product.title}
            className="w-full h-[400px] object-contain rounded-lg transition-transform duration-300 hover:scale-105"
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/300?text=Image+Error";
            }}
          />
        </div>

        <div>
          <span className="inline-block bg-gray-600 text-white text-sm px-3 py-1 rounded mb-3">
            {product.category}
          </span>
          <h2 className="text-3xl font-bold text-text-light mb-4">
            {product.title}
          </h2>
          <h3 className="text-2xl font-bold text-primary-light mb-6">
            {product.price}
          </h3>

          <div className="mb-6">
            <h6 className="text-text-muted font-medium mb-2">Description</h6>
            <p className="text-text-light">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
              enim ad minim veniam, quis nostrud exercitation ullamco laboris.
            </p>
          </div>

          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-3">
              <FaTruck className="text-primary-light" />
              <span className="text-text-light">Free Delivery</span>
            </div>
            <div className="flex items-center gap-3">
              <FaUndo className="text-primary-light" />
              <span className="text-text-light">7 Days Return Policy</span>
            </div>
            <div className="flex items-center gap-3">
              <FaShieldAlt className="text-primary-light" />
              <span className="text-text-light">1 Year Warranty</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mb-6">
            <button
              onClick={() => addToCart(product)}
              className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-8 py-3 rounded-lg font-medium transition-all hover:-translate-y-0.5"
            >
              <FaCartPlus /> Add to Cart
            </button>
            <button
              onClick={() => toggleWishlist(product)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                inWishlist
                  ? "bg-red-500 text-white"
                  : "border border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
              }`}
            >
              {inWishlist ? <FaHeart /> : <FaRegHeart />}
              {inWishlist ? "In Wishlist" : "Add to Wishlist"}
            </button>
          </div>

          <Link
            to="/cart"
            className="inline-flex items-center gap-2 border border-white text-white px-6 py-3 rounded-lg font-medium transition-all hover:bg-white/10"
          >
            <FaShoppingCart /> Go to Cart
          </Link>
        </div>
      </div>

      {/* ── Edit Modal ── */}
      <EditProductModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        product={product}
        onUpdateProduct={handleUpdateProduct}
      />

      {/* ── Delete Confirmation Modal ── */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-bg-darker border border-red-500/50 rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
                  <FaExclamationTriangle className="text-red-500 text-xl" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-text-light">
                    Delete Product?
                  </h3>
                  <p className="text-text-muted text-sm">
                    This action cannot be undone
                  </p>
                </div>
              </div>

              <div className="bg-bg-dark border border-border-color rounded-lg p-4 mb-6">
                <p className="text-text-light mb-2">
                  Are you sure you want to delete:
                </p>
                <p className="text-primary-light font-semibold">
                  {product.title}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-3 border border-border-color text-text-light rounded-lg font-medium hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteProduct}
                  className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
