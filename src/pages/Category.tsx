import { useState, useMemo, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { VehicleCard } from "@/components/VehicleCard";
import { useProductsByCategory, useProductsByCategoryName, useCategories, useSubCategories } from "@/hooks/useApi";
import { Car, X, ChevronDown, ArrowUpDown } from "lucide-react";
import { formatPrice } from "@/data/products";

const Category = () => {
  const { category } = useParams<{ category: string }>();

  const [sortBy, setSortBy] = useState("newest");
  const [selectedSubCategory, setSelectedSubCategory] = useState("all");
  const [yearMin, setYearMin] = useState("");
  const [yearMax, setYearMax] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const { data: categories } = useCategories();
  const { data: allSubcategories } = useSubCategories();

  const slugMatch = useCallback((name: string, slug: string) => {
    const n = name.toLowerCase();
    const s = slug.toLowerCase();
    return n === s || n.replace(/\s+/g, "-") === s || n.replace(/[^a-z0-9]/g, "") === s.replace(/[^a-z0-9]/g, "");
  }, []);

  const currentCategory = useMemo(() => {
    if (!categories || !category) return null;
    return (categories as any[]).find((cat) => slugMatch(cat.name, category)) || null;
  }, [categories, category, slugMatch]);

  const hasValidCategoryId = !!currentCategory?.id;

  const { data: productsByCategory, loading: loadingById } = useProductsByCategory(
    currentCategory?.id || 0,
    hasValidCategoryId
  );
  const { data: productsByName, loading: loadingByName } = useProductsByCategoryName(
    category || "",
    !hasValidCategoryId && !!category
  );

  const categoryProducts: any[] = useMemo(
    () => ((hasValidCategoryId ? productsByCategory : productsByName) as any[]) || [],
    [hasValidCategoryId, productsByCategory, productsByName]
  );
  const loading = hasValidCategoryId ? loadingById : loadingByName;

  const subcategories = useMemo(() => {
    if (!allSubcategories || !currentCategory) return [];
    return (allSubcategories as any[]).filter((s) => s.categoryId === currentCategory.id);
  }, [allSubcategories, currentCategory]);

  // Derive model names from actual products (fallback when subcategories API is slow/empty)
  const modelOptions = useMemo(() => {
    const fromProducts = categoryProducts
      .map((p: any) => p.subcategory?.name)
      .filter(Boolean);
    const fromSubcats = subcategories.map((s: any) => s.name);
    const merged = [...new Set([...fromSubcats, ...fromProducts])].sort();
    return merged;
  }, [categoryProducts, subcategories]);

  const yearOptions = useMemo(() => {
    const years = categoryProducts
      .map((p: any) => Number(p.specs?.year || p.year))
      .filter((y) => y > 1900 && y <= new Date().getFullYear() + 1);
    return [...new Set(years)].sort((a, b) => b - a);
  }, [categoryProducts]);

  const priceBounds = useMemo(() => {
    const prices = categoryProducts.map((p: any) => p.skus?.[0]?.price ?? p.price ?? 0).filter(Boolean);
    if (!prices.length) return { min: 0, max: 0 };
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [categoryProducts]);

  const filtered = useMemo(() => {
    return categoryProducts.filter((p: any) => {
      if (selectedSubCategory !== "all" && (p.subcategory?.name || "") !== selectedSubCategory) return false;
      const year = Number(p.specs?.year || p.year || 0);
      if (yearMin && year && year < Number(yearMin)) return false;
      if (yearMax && year && year > Number(yearMax)) return false;
      const price = p.skus?.[0]?.price ?? p.price ?? 0;
      if (priceMin && price < Number(priceMin)) return false;
      if (priceMax && price > Number(priceMax)) return false;
      return true;
    });
  }, [categoryProducts, selectedSubCategory, yearMin, yearMax, priceMin, priceMax]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a: any, b: any) => {
      const pA = a.skus?.[0]?.price ?? a.price ?? 0;
      const pB = b.skus?.[0]?.price ?? b.price ?? 0;
      switch (sortBy) {
        case "price-low": return pA - pB;
        case "price-high": return pB - pA;
        case "name": return a.name.localeCompare(b.name);
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [filtered, sortBy]);

  const categoryDisplayName = currentCategory?.name || category || "Vehicles";
  const categoryImage = currentCategory?.image || "";

  const resetFilters = () => {
    setSelectedSubCategory("all");
    setYearMin(""); setYearMax("");
    setPriceMin(""); setPriceMax("");
  };

  const hasActiveFilters = selectedSubCategory !== "all" || !!yearMin || !!yearMax || !!priceMin || !!priceMax;

  const filterChips = [
    selectedSubCategory !== "all" && { label: `Model: ${selectedSubCategory}`, clear: () => setSelectedSubCategory("all") },
    yearMin && { label: `From ${yearMin}`, clear: () => setYearMin("") },
    yearMax && { label: `To ${yearMax}`, clear: () => setYearMax("") },
    priceMin && { label: `Min ${formatPrice(Number(priceMin))}`, clear: () => setPriceMin("") },
    priceMax && { label: `Max ${formatPrice(Number(priceMax))}`, clear: () => setPriceMax("") },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  return (
    <>
      <Helmet>
        <title>{`${categoryDisplayName} Cars for Sale in Nairobi, Kenya — Gold Standard Cars`}</title>
        <meta name="description" content={`Browse ${categoryDisplayName} vehicles for sale at Gold Standard Cars Nairobi. New and pre-owned ${categoryDisplayName} cars available. Visit our showroom on Ngong Road or call 0725 069988.`} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`https://www.goldstandardcars.co.ke/category/${categoryDisplayName.toLowerCase()}`} />
        <meta property="og:title" content={`${categoryDisplayName} Cars for Sale — Gold Standard Cars Nairobi`} />
        <meta property="og:description" content={`New and pre-owned ${categoryDisplayName} vehicles in Nairobi, Kenya. Contact Gold Standard Cars on 0725 069988.`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta property="og:image" content="https://www.goldstandardcars.co.ke/logo.png" />
      </Helmet>

      <div className="min-h-screen bg-[#f4f4f5] flex flex-col">
        <Navigation />

        {/* ── Hero Banner ── */}
        <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0f0f0f 0%, #1c1c1c 50%, #111 100%)" }}>
          {/* Background image (category image if available) */}
          {categoryImage && (
            <img
              src={categoryImage}
              alt={categoryDisplayName}
              className="absolute inset-0 w-full h-full object-cover opacity-10"
            />
          )}
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/30" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-xs text-white/40 mb-3">
              <Link to="/" className="hover:text-white/70 transition-colors">Home</Link>
              <span>/</span>
              <span className="text-white/70">{categoryDisplayName}</span>
            </nav>

            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-none">
                  {categoryDisplayName}
                </h1>
                {!loading && (
                  <p className="text-xs text-white/50 mt-1.5">
                    <span className="text-white font-semibold">{sorted.length}</span>
                    {" "}{sorted.length === 1 ? "vehicle" : "vehicles"} available
                    {categoryProducts.length !== sorted.length && hasActiveFilters && (
                      <span className="text-white/30"> of {categoryProducts.length}</span>
                    )}
                  </p>
                )}
              </div>

              {/* Quick stats */}
              {!loading && categoryProducts.length > 0 && (
                <div className="flex gap-4 sm:gap-6">
                  {priceBounds.min > 0 && (
                    <div className="text-right">
                      <p className="text-[10px] text-white/40 uppercase tracking-widest">From</p>
                      <p className="text-sm font-bold text-white">{formatPrice(priceBounds.min)}</p>
                    </div>
                  )}
                  {subcategories.length > 0 && (
                    <div className="text-right">
                      <p className="text-[10px] text-white/40 uppercase tracking-widest">Models</p>
                      <p className="text-sm font-bold text-white">{subcategories.length}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Filter Bar ── */}
        <div className="bg-white border-b border-gray-200 shadow-sm sticky top-[64px] z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">

            {/* Top row: filter groups + sort */}
            <div className="flex items-stretch gap-0 divide-x divide-gray-100 overflow-x-auto scrollbar-none">

              {/* Model dropdown */}
              <div className="flex items-center gap-2 py-3 pr-4 shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">Model</span>
                <div className="relative">
                  <select
                    value={selectedSubCategory}
                    onChange={e => setSelectedSubCategory(e.target.value)}
                    className={`appearance-none text-xs font-semibold rounded-full pl-3 pr-6 py-1.5 border-none focus:outline-none focus:ring-2 focus:ring-gray-900 cursor-pointer transition-colors ${
                      selectedSubCategory !== "all"
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    <option value="all">All Models</option>
                    {modelOptions.map((m: string) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <ChevronDown
                    size={11}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none ${selectedSubCategory !== "all" ? "text-white/70" : "text-gray-400"}`}
                  />
                </div>
              </div>

              {/* Year group */}
              <div className="flex items-center gap-2 px-4 py-3 shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">Year</span>
                <div className="flex items-center gap-1.5">
                  <div className="relative">
                    <select
                      value={yearMin}
                      onChange={e => setYearMin(e.target.value)}
                      className="appearance-none text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 border-none rounded-full pl-3 pr-6 py-1.5 focus:outline-none focus:ring-2 focus:ring-gray-900 cursor-pointer transition-colors"
                    >
                      <option value="">From</option>
                      {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                    <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                  <span className="text-gray-300 text-xs">–</span>
                  <div className="relative">
                    <select
                      value={yearMax}
                      onChange={e => setYearMax(e.target.value)}
                      className="appearance-none text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 border-none rounded-full pl-3 pr-6 py-1.5 focus:outline-none focus:ring-2 focus:ring-gray-900 cursor-pointer transition-colors"
                    >
                      <option value="">To</option>
                      {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                    <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Price group */}
              <div className="flex items-center gap-2 px-4 py-3 shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 shrink-0">Price</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    placeholder={priceBounds.min > 0 ? formatPrice(priceBounds.min) : "Min"}
                    value={priceMin}
                    onChange={e => setPriceMin(e.target.value)}
                    className="text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 border-none rounded-full px-3 py-1.5 w-28 focus:outline-none focus:ring-2 focus:ring-gray-900 placeholder-gray-400 transition-colors"
                  />
                  <span className="text-gray-300 text-xs">–</span>
                  <input
                    type="number"
                    placeholder={priceBounds.max > 0 ? formatPrice(priceBounds.max) : "Max"}
                    value={priceMax}
                    onChange={e => setPriceMax(e.target.value)}
                    className="text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 border-none rounded-full px-3 py-1.5 w-28 focus:outline-none focus:ring-2 focus:ring-gray-900 placeholder-gray-400 transition-colors"
                  />
                </div>
              </div>

              {/* Clear */}
              {hasActiveFilters && (
                <div className="flex items-center px-3 py-3 shrink-0">
                  <button
                    onClick={resetFilters}
                    className="flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-600 transition-colors"
                  >
                    <X size={12} /> Clear
                  </button>
                </div>
              )}

              {/* Sort — pushed to right */}
              <div className="flex items-center gap-2 pl-4 py-3 ml-auto shrink-0">
                <ArrowUpDown size={12} className="text-gray-400 shrink-0" />
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="text-xs font-semibold text-gray-700 bg-transparent border-none focus:outline-none cursor-pointer"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price ↑</option>
                  <option value="price-high">Price ↓</option>
                  <option value="name">A – Z</option>
                </select>
              </div>
            </div>

            {/* Active filter chips row */}
            {filterChips.length > 0 && (
              <div className="flex items-center gap-2 pb-3 overflow-x-auto scrollbar-none">
                {filterChips.map(({ label, clear }) => (
                  <span
                    key={label}
                    className="shrink-0 inline-flex items-center gap-1.5 bg-gray-900 text-white text-[11px] font-semibold px-3 py-1 rounded-full"
                  >
                    {label}
                    <button onClick={clear} className="hover:text-red-300 transition-colors leading-none">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Main content ── */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-gray-200 animate-pulse aspect-[3/4]" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-5">
                <Car size={36} className="text-gray-300" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">No vehicles found</h2>
              <p className="text-sm text-gray-400 mb-7 max-w-xs">
                {hasActiveFilters
                  ? "No vehicles match your current filters. Try adjusting or clearing them."
                  : `No ${categoryDisplayName} vehicles are listed yet.`}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-sm font-semibold text-white bg-black hover:bg-gray-800 px-6 py-3 rounded-full transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {sorted.map((product: any) => (
                <VehicleCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Category;
