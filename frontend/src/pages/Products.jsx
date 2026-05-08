import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { FaPlus, FaTimes } from "react-icons/fa";
import ProductCard from "../components/ProductCard";
import Filter from "../components/Filter";
import ProductsHero from "../components/ProductsHero";
import AddProductModal from "../components/AddProductModal";
import { products as defaultProducts } from "../data/products";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const { showToast } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  // Custom products added via "Add Product"
  const [customProducts, setCustomProducts] = useState(() => {
    const saved = localStorage.getItem("customProducts");
    return saved ? JSON.parse(saved) : [];
  });

  // Edits made to default products — re-read fresh on every mount
  const [editedProducts] = useState(() => {
    const saved = localStorage.getItem("editedProducts");
    return saved ? JSON.parse(saved) : {};
  });

  // Combine: apply edits to defaults, then append custom products
  const allProducts = [
    ...defaultProducts.map((p) =>
      editedProducts[p.id] ? { ...p, ...editedProducts[p.id] } : p,
    ),
    ...customProducts,
  ];

  const [selectedCategories, setSelectedCategories] = useState([
    "Clothing",
    "Electronics",
  ]);
  const [priceRange, setPriceRange] = useState(300000);
  const [sortBy, setSortBy] = useState("default");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const categories = ["Clothing", "Electronics"];
  const maxPrice = 300000;

  // Save custom products to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("customProducts", JSON.stringify(customProducts));
  }, [customProducts]);

  const handleCategoryChange = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const handleReset = () => {
    setSelectedCategories(["Clothing", "Electronics"]);
    setPriceRange(300000);
    setSortBy("default");
    setSearchParams({});
  };

  const clearSearch = () => {
    setSearchParams({});
  };

  const handleAddProduct = (newProduct) => {
    setCustomProducts((prev) => [newProduct, ...prev]);
    showToast(`${newProduct.title} added successfully!`, "success");
  };

  const filteredProducts = useMemo(() => {
    let filtered = allProducts.filter((p) => {
      const categoryOk = selectedCategories.includes(p.category);
      const priceNum = Number(p.price.replace(/[^0-9.]/g, ""));
      const priceOk = priceNum <= priceRange;

      const searchOk = searchQuery
        ? p.title.toLowerCase().includes(searchQuery.toLowerCase())
        : true;

      return categoryOk && priceOk && searchOk;
    });

    if (sortBy === "price-low") {
      filtered.sort(
        (a, b) =>
          Number(a.price.replace(/[^0-9.]/g, "")) -
          Number(b.price.replace(/[^0-9.]/g, "")),
      );
    } else if (sortBy === "price-high") {
      filtered.sort(
        (a, b) =>
          Number(b.price.replace(/[^0-9.]/g, "")) -
          Number(a.price.replace(/[^0-9.]/g, "")),
      );
    } else if (sortBy === "name-az") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "name-za") {
      filtered.sort((a, b) => b.title.localeCompare(a.title));
    }

    return filtered;
  }, [allProducts, selectedCategories, priceRange, sortBy, searchQuery]);

  return (
    <div>
      <ProductsHero />

      <div id="products-section" className="container mx-auto px-4 py-8">
        {searchQuery && (
          <div className="flex items-center gap-3 mb-6 p-4 bg-bg-darker rounded-lg border border-border-color">
            <span className="text-text-light">
              Search results for:{" "}
              <strong className="text-primary-light">"{searchQuery}"</strong>
            </span>
            <button
              onClick={clearSearch}
              className="flex items-center gap-1 px-3 py-1 text-sm bg-red-500/20 text-red-400 rounded-full hover:bg-red-500/30 transition-all"
            >
              <FaTimes /> Clear
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <Filter
              categories={categories}
              selectedCategories={selectedCategories}
              onCategoryChange={handleCategoryChange}
              maxPrice={maxPrice}
              priceRange={priceRange}
              onPriceChange={setPriceRange}
              onReset={handleReset}
            />

            {/* Only admins can add products */}
            {isAdmin && (
              <>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full mt-4 flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white py-3 px-4 rounded-lg font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <FaPlus /> Add New Product
                </button>

                {customProducts.length > 0 && (
                  <div className="mt-4 p-4 bg-bg-darker border border-border-color rounded-lg">
                    <p className="text-text-muted text-sm">
                      <span className="text-primary-light font-semibold">
                        {customProducts.length}
                      </span>{" "}
                      custom product{customProducts.length !== 1 ? "s" : ""}{" "}
                      added
                    </p>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            "Are you sure you want to delete all custom products?",
                          )
                        ) {
                          setCustomProducts([]);
                          showToast("All custom products deleted", "info");
                        }
                      }}
                      className="mt-2 text-xs text-red-400 hover:text-red-500 transition-colors"
                    >
                      Clear all custom products
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-xl font-semibold text-text-light">
                {searchQuery ? "Search Results" : "All Products"}
              </h4>
              <span className="text-text-muted">
                {filteredProducts.length} products
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-text-muted text-lg">
                  {searchQuery
                    ? `No products found for "${searchQuery}"`
                    : "No products match your filters."}
                </p>
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="mt-4 px-6 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-all"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddProduct={handleAddProduct}
      />
    </div>
  );
}
