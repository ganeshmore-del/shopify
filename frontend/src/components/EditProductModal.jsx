import { useState, useEffect } from "react";
import { FaTimes, FaEdit, FaImage, FaSave } from "react-icons/fa";

export default function EditProductModal({
  isOpen,
  onClose,
  product,
  onUpdateProduct,
}) {
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    img: "",
    category: "Electronics",
  });
  const [errors, setErrors] = useState({});

  // Pre-fill form with current product data every time modal opens
  useEffect(() => {
    if (product && isOpen) {
      // Strip ₹ and commas: "₹2,999" → "2999"
      const rawPrice = String(product.price)
        .replace(/₹/g, "")
        .replace(/,/g, "")
        .trim();

      setFormData({
        title: product.title || "",
        price: rawPrice || "",
        img: product.img || "",
        category: product.category || "Electronics",
      });
      setErrors({});
    }
  }, [product, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Product title is required";
    if (!formData.price.toString().trim()) {
      newErrors.price = "Price is required";
    } else if (isNaN(formData.price) || Number(formData.price) <= 0) {
      newErrors.price = "Enter a valid price greater than 0";
    }
    if (!formData.img.trim()) {
      newErrors.img = "Image URL is required";
    } else {
      try {
        new URL(formData.img);
      } catch {
        newErrors.img = "Enter a valid URL";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const updatedProduct = {
      ...product,
      title: formData.title.trim(),
      price: `₹${Number(formData.price).toLocaleString("en-IN")}`,
      img: formData.img.trim(),
      category: formData.category,
    };

    onUpdateProduct(updatedProduct);
    onClose();
  };

  if (!isOpen || !product) return null;

  // Detect what changed for live diff highlighting
  const rawOriginalPrice = String(product.price)
    .replace(/₹/g, "")
    .replace(/,/g, "")
    .trim();
  const titleChanged = formData.title !== product.title;
  const priceChanged = formData.price !== rawOriginalPrice;
  const imgChanged = formData.img !== product.img;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-bg-darker border border-border-color rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-color sticky top-0 bg-bg-darker z-10">
          <h3 className="text-xl font-bold text-text-light flex items-center gap-2">
            <FaEdit className="text-primary-light" />
            Edit Product
          </h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-red-500 transition-colors"
          >
            <FaTimes size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Product Title */}
          <div>
            <label className="block text-text-light font-medium mb-2">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Wireless Bluetooth Headphones"
              className={`w-full px-4 py-2.5 bg-bg-dark border rounded-lg text-text-light placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all ${
                errors.title
                  ? "border-red-500"
                  : titleChanged
                    ? "border-primary-light"
                    : "border-border-color focus:border-primary"
              }`}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
          </div>

          {/* Price */}
          <div>
            <label className="block text-text-light font-medium mb-2">
              Price (₹) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-semibold">
                ₹
              </span>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="e.g., 2999"
                min="1"
                step="1"
                className={`w-full pl-8 pr-4 py-2.5 bg-bg-dark border rounded-lg text-text-light placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all ${
                  errors.price
                    ? "border-red-500"
                    : priceChanged
                      ? "border-primary-light"
                      : "border-border-color focus:border-primary"
                }`}
              />
            </div>
            {errors.price && (
              <p className="text-red-500 text-sm mt-1">{errors.price}</p>
            )}
            {priceChanged && !errors.price && formData.price && (
              <p className="text-primary-light text-xs mt-1">
                Preview: ₹{Number(formData.price).toLocaleString("en-IN")}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-text-light font-medium mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-bg-dark border border-border-color rounded-lg text-text-light focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-all"
            >
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
            </select>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-text-light font-medium mb-2">
              Image URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              name="img"
              value={formData.img}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              className={`w-full px-4 py-2.5 bg-bg-dark border rounded-lg text-text-light placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all ${
                errors.img
                  ? "border-red-500"
                  : imgChanged
                    ? "border-primary-light"
                    : "border-border-color focus:border-primary"
              }`}
            />
            {errors.img && (
              <p className="text-red-500 text-sm mt-1">{errors.img}</p>
            )}
            <p className="text-text-muted text-xs mt-1 flex items-center gap-1">
              <FaImage className="text-primary-light" /> Paste a direct image
              URL
            </p>
          </div>

          {/* Image Preview */}
          {formData.img && !errors.img && (
            <div className="border border-border-color rounded-lg p-3 bg-bg-dark">
              <p className="text-text-muted text-sm mb-2">
                {imgChanged ? (
                  <span className="text-primary-light font-medium">
                    New image preview:
                  </span>
                ) : (
                  "Current image:"
                )}
              </p>
              <img
                src={formData.img}
                alt="Preview"
                className="w-full h-44 object-contain rounded"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/300?text=Invalid+URL";
                }}
              />
            </div>
          )}

          {/* Changes summary */}
          {(titleChanged || priceChanged || imgChanged) && (
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
              <p className="text-primary-light text-sm font-medium mb-1">
                Changes detected:
              </p>
              <ul className="text-text-muted text-xs space-y-0.5">
                {titleChanged && <li>• Name updated</li>}
                {priceChanged && <li>• Price updated</li>}
                {imgChanged && <li>• Image updated</li>}
              </ul>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-border-color text-text-light rounded-lg font-medium hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              <FaSave /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
