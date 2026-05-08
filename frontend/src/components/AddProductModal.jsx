import { useState } from "react";
import { FaTimes, FaPlus, FaImage } from "react-icons/fa";

export default function AddProductModal({ isOpen, onClose, onAddProduct }) {
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    img: "",
    category: "Electronics",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Product title is required";
    }

    if (!formData.price.trim()) {
      newErrors.price = "Price is required";
    } else if (isNaN(formData.price) || Number(formData.price) <= 0) {
      newErrors.price = "Please enter a valid price";
    }

    if (!formData.img.trim()) {
      newErrors.img = "Image URL is required";
    } else {
      try {
        new URL(formData.img);
      } catch {
        newErrors.img = "Please enter a valid URL";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const newProduct = {
      id: Date.now(),
      title: formData.title.trim(),
      price: `₹${Number(formData.price).toLocaleString("en-IN")}`,
      img: formData.img.trim(),
      category: formData.category,
    };

    onAddProduct(newProduct);

    // Reset form
    setFormData({
      title: "",
      price: "",
      img: "",
      category: "Electronics",
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-bg-darker border border-border-color rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-color sticky top-0 bg-bg-darker z-10">
          <h3 className="text-xl font-bold text-text-light flex items-center gap-2">
            <FaPlus className="text-primary-light" /> Add New Product
          </h3>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-red-500 transition-colors"
          >
            <FaTimes size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Product Title */}
          <div>
            <label className="block text-text-light font-medium mb-2">
              Product Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Wireless Bluetooth Headphones"
              className={`w-full px-4 py-2 bg-bg-dark border ${
                errors.title ? "border-red-500" : "border-border-color"
              } rounded-lg text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-all`}
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
          </div>

          <div>
            <label className="block text-text-light font-medium mb-2">
              Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="e.g., 2999"
              min="0"
              step="1"
              className={`w-full px-4 py-2 bg-bg-dark border ${
                errors.price ? "border-red-500" : "border-border-color"
              } rounded-lg text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-all`}
            />
            {errors.price && (
              <p className="text-red-500 text-sm mt-1">{errors.price}</p>
            )}
          </div>

          <div>
            <label className="block text-text-light font-medium mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-bg-dark border border-border-color rounded-lg text-text-light focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-all"
            >
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
            </select>
          </div>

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
              className={`w-full px-4 py-2 bg-bg-dark border ${
                errors.img ? "border-red-500" : "border-border-color"
              } rounded-lg text-text-light placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 transition-all`}
            />
            {errors.img && (
              <p className="text-red-500 text-sm mt-1">{errors.img}</p>
            )}
            <p className="text-text-muted text-xs mt-1 flex items-center gap-1">
              <FaImage className="text-primary-light" /> Paste a direct image
              URL from Unsplash, Pinterest, or other sources
            </p>
          </div>

          {formData.img && !errors.img && (
            <div className="border border-border-color rounded-lg p-3 bg-bg-dark">
              <p className="text-text-muted text-sm mb-2">Preview:</p>
              <img
                src={formData.img}
                alt="Preview"
                className="w-full h-48 object-contain rounded"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/300?text=Invalid+URL";
                }}
              />
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-border-color text-text-light rounded-lg font-medium hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2"
            >
              <FaPlus /> Add Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
