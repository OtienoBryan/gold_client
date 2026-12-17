import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCategories, useSearchProductsDebounced, useSubCategories } from "@/hooks/useApi";
import { LoadingWine } from "@/components/ui/lottie-loader";
import { formatPrice } from "@/data/products";
import { productSlug } from "@/lib/utils";
import { apiService } from "@/services/api";
import {
  MapPin,
  Search,
  X,
  Phone,
  Home,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Filter state
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"category" | "subCategory" | "year" | null>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const mobileFilterDrawerRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState({
    category: "",
    subCategory: "",
    year: "",
    bodyTypes: [] as string[],
    yearMin: "",
    yearMax: "",
    priceMin: "",
    priceMax: "",
    fuels: [] as string[],
    transmissions: [] as string[],
    conditions: [] as string[],
  });

  const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Pickup Truck", "Coupe", "Van", "Minibus", "Wagon"];
  const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"];
  const TRANSMISSIONS = ["Automatic", "Manual"];
  const CONDITIONS = ["Brand New", "Foreign Used", "Locally Used"];
  const YEARS = Array.from({ length: new Date().getFullYear() - 1999 }, (_, i) => String(new Date().getFullYear() - i));

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.category) n++;
    if (filters.subCategory) n++;
    n += filters.bodyTypes.length;
    if (filters.yearMin || filters.yearMax) n++;
    if (filters.priceMin || filters.priceMax) n++;
    n += filters.fuels.length;
    n += filters.transmissions.length;
    n += filters.conditions.length;
    return n;
  }, [filters]);

  const toggleMulti = (key: "bodyTypes" | "fuels" | "transmissions" | "conditions", value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter(v => v !== value) : [...prev[key], value],
    }));
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (filters.category) params.set("category", filters.category);
    if (filters.subCategory) params.set("subCategory", filters.subCategory);
    if (filters.bodyTypes.length) params.set("bodyType", filters.bodyTypes.join(","));
    if (filters.yearMin) params.set("yearMin", filters.yearMin);
    if (filters.yearMax) params.set("yearMax", filters.yearMax);
    if (filters.priceMin) params.set("priceMin", filters.priceMin);
    if (filters.priceMax) params.set("priceMax", filters.priceMax);
    if (filters.fuels.length) params.set("fuel", filters.fuels.join(","));
    if (filters.transmissions.length) params.set("transmission", filters.transmissions.join(","));
    if (filters.conditions.length) params.set("condition", filters.conditions.join(","));
    navigate(`/vehicles?${params.toString()}`);
    setShowFilterDropdown(false);
  };

  const clearFilters = () => {
    setFilters({ category: "", subCategory: "", year: "", bodyTypes: [], yearMin: "", yearMax: "", priceMin: "", priceMax: "", fuels: [], transmissions: [], conditions: [] });
  };

  const applyInlineFilter = () => {
    const params = new URLSearchParams();
    if (filters.category) params.set("category", filters.category);
    if (filters.subCategory) params.set("subCategory", filters.subCategory);
    if (filters.year) params.set("year", filters.year);
    navigate(`/vehicles?${params.toString()}`);
  };
  const { data: rawCategories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const apiCategories: any[] = rawCategories ?? [];
  
  // Fetch all subcategories - only when needed (not blocking)
  const { data: rawSubcategories } = useSubCategories();
  const allSubcategories: any[] = rawSubcategories ?? [];
  
  // Get search suggestions
  const { data: searchSuggestions = [], loading: suggestionsLoading } = useSearchProductsDebounced(searchQuery, 200);

  // Subcategories for the selected category in the filter bar
  const selectedCategoryObj = useMemo(
    () => apiCategories.find((c: any) => c.name === filters.category),
    [apiCategories, filters.category]
  );
  const filteredSubCategories = useMemo(
    () => selectedCategoryObj
      ? allSubcategories.filter((s: any) => s.categoryId === selectedCategoryObj.id && s.isActive)
      : [],
    [allSubcategories, selectedCategoryObj]
  );

  // Helper function to get subcategories for a category
  const getSubcategoriesForCategory = (categoryName: string, categoryId?: number) => {
    // First check if it's a hardcoded category with static subcategories
    const staticSubcategories: Record<string, Array<{ name: string; path: string }>> = {
      "Wine": [
        { name: "Red Wine", path: "/category/red-wine" },
        { name: "Champagne", path: "/category/champagne" },
        { name: "White Wine", path: "/category/white-wine" },
        { name: "Rose", path: "/category/rose" },
        { name: "Sparkling", path: "/category/sparkling" }
      ]
    };

    if (staticSubcategories[categoryName]) {
      return staticSubcategories[categoryName];
    }

    // For API categories, get subcategories from API
    if (categoryId && allSubcategories) {
      const apiSubcategories = allSubcategories
        .filter((sub: any) => sub.categoryId === categoryId && sub.isActive)
        .map((sub: any) => ({
          name: sub.name,
          path: `/category/${sub.name.toLowerCase().replace(/\s+/g, '-')}`
        }));
      
      if (apiSubcategories.length > 0) {
        return apiSubcategories;
      }
    }

    return null;
  };

  // Create categories array with API data and fallback to static data - Chupa Chap Style
  const categories = useMemo(() => {
    const baseCategories = [
      { name: "Home", path: "/", icon: "🏠", id: undefined },
      { name: "Beer", path: "/category/beer", icon: "🍺", id: undefined },
      { 
        name: "Wine", 
        path: "/category/wine", 
        icon: "🍷",
        id: undefined,
        subcategories: getSubcategoriesForCategory("Wine")
      }
    ];

    // Add API categories with their subcategories
    const apiCategoriesList = apiCategories
      ?.filter(cat => !['beer', 'wine', 'spirits', 'more'].includes(cat.name.toLowerCase()))
      .map(category => {
        const subcategories = getSubcategoriesForCategory(category.name, category.id);
        return {
          name: category.name,
          path: `/category/${category.name.toLowerCase()}`,
          icon: getCategoryIcon(category.name),
          id: category.id,
          subcategories: subcategories || undefined
        };
      }) || [];

    return [
      ...baseCategories,
      ...apiCategoriesList,
      { name: "Blog", path: "/blog", icon: "📝", id: undefined },
    ];
  }, [apiCategories, allSubcategories]);

  // Helper function to get appropriate icon for category
  function getCategoryIcon(categoryName: string): string {
    const name = categoryName.toLowerCase();
    if (name.includes('wine')) return "🍷";
    if (name.includes('beer')) return "🍺";
    if (name.includes('spirit') || name.includes('whiskey') || name.includes('vodka') || name.includes('gin')) return "🥃";
    if (name.includes('champagne') || name.includes('sparkling')) return "🥂";
    if (name.includes('cocktail')) return "🍹";
    if (name.includes('liqueur')) return "🍸";
    return "🍷"; // Default icon
  }

  const isActiveCategory = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname === path;
  };

  const handleSearch = (e: React.SyntheticEvent) => {
    e.preventDefault();
    void (async () => {
      const trimmedQuery = searchQuery.trim()
      if (!trimmedQuery) return

      try {
        // Fetch fresh results immediately so we don't depend on the debounced suggestions state.
        const results = await apiService.searchProducts(trimmedQuery)
        if (Array.isArray(results) && results.length > 0) {
          const lowerQuery = trimmedQuery.toLowerCase()
          const exactMatch =
            results.find((p: any) => p?.name?.toLowerCase() === lowerQuery) ??
            results.find((p: any) => productSlug(p)?.toLowerCase() === lowerQuery)

          // Always take user to a product page when there is at least one result.
          const target = exactMatch ?? results[0]
          navigate(`/product/${productSlug(target)}`)
          setSearchQuery("")
          setShowSuggestions(false)
          return
        }
      } catch (err) {
        // If API fails, fall back to home search results.
        console.error("Search navigation failed:", err)
      }

      // Navigate to home page with search query
      navigate(`/?search=${encodeURIComponent(trimmedQuery)}`)
      setSearchQuery("")
      setShowSuggestions(false)
    })()
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setShowSuggestions(value.length > 0);
    setSelectedSuggestionIndex(-1);
  };

  const handleSuggestionClick = (product: any) => {
    navigate(`/product/${productSlug(product)}`);
    setSearchQuery("");
    setShowSuggestions(false);
  };

  // Returns the display price for a product: lowest SKU price when SKUs exist, else product.price
  const getDisplayPrice = (product: any): string => {
    if (product.skus && product.skus.length > 0) {
      const min = Math.min(...product.skus.map((s: any) => s.price));
      return `From KES ${formatPrice(min)}`;
    }
    return `KES ${formatPrice(product.price)}`;
  };

  const handleBrandClick = (brand: string) => {
    navigate(`/brands/${encodeURIComponent(brand)}`);
    setSearchQuery("");
    setShowSuggestions(false);
  };

  // Extract unique brands from search suggestions
  const uniqueBrands = useMemo(() => {
    if (!searchSuggestions || searchSuggestions.length === 0 || !searchQuery) return [];
    const brands = new Set<string>();
    const lowerQuery = searchQuery.toLowerCase();
    searchSuggestions.forEach((product: any) => {
      if (product.brand) {
        // Include brand if it matches the search query or if any product with this brand matches
        const brandMatches = product.brand.toLowerCase().includes(lowerQuery);
        if (brandMatches) {
          brands.add(product.brand);
        }
      }
    });
    return Array.from(brands).slice(0, 5); // Limit to 5 brands
  }, [searchSuggestions, searchQuery]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "Enter":
        // Use the same logic as form submit so we always navigate correctly
        // even when debounced suggestions haven't updated yet.
        e.preventDefault()
        void handleSearch(e)
        break
      case 'ArrowDown':
        if (!showSuggestions || searchSuggestions.length === 0) return
        e.preventDefault()
        setSelectedSuggestionIndex(prev =>
          prev < searchSuggestions.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        if (!showSuggestions || searchSuggestions.length === 0) return
        e.preventDefault()
        setSelectedSuggestionIndex(prev =>
          prev > 0 ? prev - 1 : searchSuggestions.length - 1
        )
        break
      case 'Escape':
        setShowSuggestions(false)
        setSelectedSuggestionIndex(-1)
        break
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
      }
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node) &&
        !mobileFilterDrawerRef.current?.contains(event.target as Node)
      ) {
        setShowFilterDropdown(false);
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      {/* Main Navigation */}
      <nav
        className="relative border-b border-white/10 shadow-2xl sticky top-0 z-50"
        style={{ background: 'linear-gradient(180deg, #2c2c2c 0%, #111111 40%, #000000 100%)' }}
      >
        {/* Gloss highlight — mimics the filter bar's white sheen */}
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.08] to-transparent pointer-events-none z-0" />
        <div className="relative z-10 w-full px-3 sm:px-6 py-1">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            {/* Logo - Left, nudged inward */}
            <Link to="/" className="flex items-center ml-0 mr-2 shrink-0">
              <img
                src="/logo-gold-standard-cars.png"
                alt="Gold Standard Cars"
                className="h-14 sm:h-16 md:h-20 w-auto object-contain block"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </Link>
            
            {/* Inline Filter Bar - Center */}
            <div className="hidden md:flex flex-1 justify-center px-4">
              <div ref={filterDropdownRef} className="relative w-full max-w-2xl">

                {/* Bar */}
                <div className={`flex items-stretch bg-white rounded-2xl shadow-md transition-all ${openDropdown ? "ring-2 ring-wine/30 shadow-lg border border-wine/20" : "border border-gray-200 hover:shadow-lg hover:border-gray-300"}`}>

                  {/* Make */}
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === "category" ? null : "category")}
                    className={`flex-1 min-w-0 flex items-center justify-between px-4 py-3 rounded-l-2xl transition-colors text-left ${openDropdown === "category" ? "bg-gray-50" : "hover:bg-gray-50/70"}`}
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Make</p>
                      <p className={`text-[13px] font-semibold mt-1 truncate ${filters.category ? "text-gray-900" : "text-gray-400 font-normal"}`}>
                        {filters.category || "Any make"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-1 shrink-0">
                      {filters.category && (
                        <span
                          onMouseDown={e => { e.stopPropagation(); setFilters(f => ({ ...f, category: "", subCategory: "" })); setOpenDropdown(null); }}
                          className="p-0.5 rounded-full hover:bg-gray-200 text-gray-400 transition-colors"
                        ><X className="h-3 w-3" /></span>
                      )}
                      <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-200 ${openDropdown === "category" ? "rotate-180 text-wine" : ""}`} />
                    </div>
                  </button>

                  {/* Divider */}
                  <div className="w-px bg-gray-200 my-2.5 shrink-0" />

                  {/* Model */}
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === "subCategory" ? null : "subCategory")}
                    disabled={!filters.category}
                    className={`flex-1 min-w-0 flex items-center justify-between px-4 py-3 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed ${openDropdown === "subCategory" ? "bg-gray-50" : "hover:bg-gray-50/70"}`}
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Model</p>
                      <p className={`text-[13px] font-semibold mt-1 truncate ${filters.subCategory ? "text-gray-900" : "text-gray-400 font-normal"}`}>
                        {!filters.category ? "Select make first" : (filters.subCategory || "Any model")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-1 shrink-0">
                      {filters.subCategory && (
                        <span
                          onMouseDown={e => { e.stopPropagation(); setFilters(f => ({ ...f, subCategory: "" })); setOpenDropdown(null); }}
                          className="p-0.5 rounded-full hover:bg-gray-200 text-gray-400 transition-colors"
                        ><X className="h-3 w-3" /></span>
                      )}
                      <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-200 ${openDropdown === "subCategory" ? "rotate-180 text-wine" : ""}`} />
                    </div>
                  </button>

                  {/* Divider */}
                  <div className="w-px bg-gray-200 my-2.5 shrink-0" />

                  {/* Year */}
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === "year" ? null : "year")}
                    className={`flex-1 min-w-0 flex items-center justify-between px-4 py-3 transition-colors text-left ${openDropdown === "year" ? "bg-gray-50" : "hover:bg-gray-50/70"}`}
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Year</p>
                      <p className={`text-[13px] font-semibold mt-1 ${filters.year ? "text-gray-900" : "text-gray-400 font-normal"}`}>
                        {filters.year || "Any year"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-1 shrink-0">
                      {filters.year && (
                        <span
                          onMouseDown={e => { e.stopPropagation(); setFilters(f => ({ ...f, year: "" })); setOpenDropdown(null); }}
                          className="p-0.5 rounded-full hover:bg-gray-200 text-gray-400 transition-colors"
                        ><X className="h-3 w-3" /></span>
                      )}
                      <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-200 ${openDropdown === "year" ? "rotate-180 text-wine" : ""}`} />
                    </div>
                  </button>

                  {/* Search button */}
                  <button
                    type="button"
                    onClick={applyInlineFilter}
                    className="px-5 bg-wine text-white rounded-r-2xl flex items-center gap-2 text-sm font-semibold hover:bg-wine/90 active:scale-95 transition-all shrink-0"
                  >
                    <Search className="h-4 w-4" />
                    <span className="hidden lg:inline">Search</span>
                  </button>
                </div>

                {/* Dropdown panel */}
                {openDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden">

                    {openDropdown === "category" && (
                      <div className="p-2 max-h-64 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => { setFilters(f => ({ ...f, category: "", subCategory: "" })); setOpenDropdown(null); }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${!filters.category ? "bg-wine/8 text-wine font-semibold" : "text-gray-500 hover:bg-gray-50"}`}
                        >
                          <span className="flex-1 text-left">Any make</span>
                          {!filters.category && <span className="w-2 h-2 rounded-full bg-wine" />}
                        </button>
                        {apiCategories.filter((c: any) => c.isActive).map((c: any) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => { setFilters(f => ({ ...f, category: c.name, subCategory: "" })); setOpenDropdown(null); }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${filters.category === c.name ? "bg-wine/8 text-wine font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                          >
                            <span className="flex-1 text-left">{c.name}</span>
                            {filters.category === c.name && <span className="w-2 h-2 rounded-full bg-wine shrink-0" />}
                          </button>
                        ))}
                      </div>
                    )}

                    {openDropdown === "subCategory" && (
                      <div className="p-2 max-h-64 overflow-y-auto">
                        {filteredSubCategories.length === 0 ? (
                          <p className="px-3 py-4 text-sm text-gray-400 text-center">No models available for this make</p>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => { setFilters(f => ({ ...f, subCategory: "" })); setOpenDropdown(null); }}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${!filters.subCategory ? "bg-wine/8 text-wine font-semibold" : "text-gray-500 hover:bg-gray-50"}`}
                            >
                              <span className="flex-1 text-left">Any model</span>
                              {!filters.subCategory && <span className="w-2 h-2 rounded-full bg-wine" />}
                            </button>
                            {filteredSubCategories.map((s: any) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => { setFilters(f => ({ ...f, subCategory: s.name })); setOpenDropdown(null); }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${filters.subCategory === s.name ? "bg-wine/8 text-wine font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                              >
                                <span className="flex-1 text-left">{s.name}</span>
                                {filters.subCategory === s.name && <span className="w-2 h-2 rounded-full bg-wine shrink-0" />}
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    )}

                    {openDropdown === "year" && (
                      <div className="p-3">
                        <div className="grid grid-cols-5 gap-1.5 max-h-56 overflow-y-auto">
                          <button
                            type="button"
                            onClick={() => { setFilters(f => ({ ...f, year: "" })); setOpenDropdown(null); }}
                            className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors col-span-5 ${!filters.year ? "bg-wine text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                          >Any year</button>
                          {YEARS.map(y => (
                            <button
                              key={y}
                              type="button"
                              onClick={() => { setFilters(f => ({ ...f, year: y })); setOpenDropdown(null); }}
                              className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${filters.year === y ? "bg-wine text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                            >{y}</button>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                )}

              </div>
            </div>
            
            {/* User Actions - Right */}
            <div className="hidden md:flex items-center gap-3">
              <Link to="/" className="text-white/80 hover:text-white transition-all p-1.5 rounded-lg border border-white/20 hover:border-white/60 hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]" aria-label="Home">
                <Home className="h-4 w-4" />
              </Link>
              <Link to="/vehicles" className="text-white/80 hover:text-white text-sm font-medium transition-all whitespace-nowrap px-3 py-1.5 rounded-lg border border-white/20 hover:border-white/60 hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                All Vehicles
              </Link>
              <Link to="/about" className="text-white/80 hover:text-white text-sm font-medium transition-all whitespace-nowrap px-3 py-1.5 rounded-lg border border-white/20 hover:border-white/60 hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                About Us
              </Link>
              <Link to="/blog" className="text-white/80 hover:text-white text-sm font-medium transition-all whitespace-nowrap px-3 py-1.5 rounded-lg border border-white/20 hover:border-white/60 hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                Blog
              </Link>
              <Link to="/import-process" className="text-white/80 hover:text-white text-sm font-medium transition-all whitespace-nowrap px-3 py-1.5 rounded-lg border border-white/20 hover:border-white/60 hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                How We Import
              </Link>
              <Link to="/contact" className="text-white/80 hover:text-white text-sm font-medium transition-all whitespace-nowrap px-3 py-1.5 rounded-lg border border-white/20 hover:border-white/60 hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                Contact
              </Link>
            </div>

          </div>

          {/* Mobile: nav links matching desktop */}
          <div className="md:hidden border-t border-white/10 -mx-3 sm:-mx-6 px-3 sm:px-6 py-1.5">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
              <Link
                to="/"
                className={`shrink-0 p-1.5 rounded-lg transition-colors ${
                  location.pathname === "/"
                    ? "bg-white text-gray-900"
                    : "text-white/80 hover:text-white border border-white/20 hover:border-white/50"
                }`}
                aria-label="Home"
              >
                <Home className="h-4 w-4" />
              </Link>
              {[
                { label: "All Vehicles", to: "/vehicles" },
                { label: "About Us", to: "/about" },
                { label: "How We Import", to: "/import-process" },
                { label: "Blog", to: "/blog" },
                { label: "Contact", to: "/contact" },
              ].map(({ label, to }) => (
                <Link
                  key={to}
                  to={to}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    location.pathname === to
                      ? "bg-white text-gray-900 font-semibold"
                      : "text-white/80 hover:text-white border border-white/20 hover:border-white/50"
                  }`}
                >
                  {label}
                </Link>
              ))}
              <a
                href="tel:+254725069988"
                className="shrink-0 ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-yellow-400 border border-yellow-500/30 whitespace-nowrap"
              >
                <Phone className="h-3 w-3" />
                Call Us
              </a>
            </div>
          </div>
          
          {/* Mobile Filter Bar */}
          <div className="md:hidden border-t border-gray-100 px-3 pt-2 pb-2">

            {/* Collapsed trigger */}
            <button
              type="button"
              onClick={() => setShowFilterDropdown(v => !v)}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all ${
                showFilterDropdown
                  ? "bg-wine text-white border-wine shadow-md"
                  : "bg-white text-gray-700 border-gray-200 shadow-sm"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span className="text-sm font-medium truncate">
                  {[filters.category, filters.subCategory, filters.year].filter(Boolean).join(" · ") || "Filter Vehicles"}
                </span>
                {activeFilterCount > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${showFilterDropdown ? "bg-white/25 text-white" : "bg-wine text-white"}`}>
                    {activeFilterCount}
                  </span>
                )}
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 ml-2 transition-transform duration-200 ${showFilterDropdown ? "rotate-180" : ""}`} />
            </button>

          </div>
        </div>
      </nav>

      {/* Mobile Filter Drawer */}
      {showFilterDropdown && (
        <>
          <div
            className="fixed inset-0 z-[190] bg-black/50 md:hidden"
            onClick={() => setShowFilterDropdown(false)}
          />
          <div
            ref={mobileFilterDrawerRef}
            className="fixed left-0 top-0 z-[200] flex flex-col bg-white md:hidden w-[85vw] max-w-xs shadow-2xl"
            style={{ height: '100dvh' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-wine" />
                <span className="text-sm font-bold text-gray-900">Filter Vehicles</span>
                {activeFilterCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-wine text-white">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowFilterDropdown(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable filter sections */}
            <div className="flex-1 overflow-y-auto">
              {/* Make */}
              <div className="px-4 pt-4 pb-3 border-b border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Make</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilters(f => ({ ...f, category: "", subCategory: "" }))}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left ${!filters.category ? "bg-wine text-white border-wine" : "bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300"}`}
                  >Any</button>
                  {apiCategories.filter((c: any) => c.isActive).map((c: any) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFilters(f => ({ ...f, category: c.name, subCategory: "" }))}
                      className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left truncate ${filters.category === c.name ? "bg-wine text-white border-wine" : "bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300"}`}
                    >{c.name}</button>
                  ))}
                </div>
              </div>

              {/* Model */}
              <div className="px-4 pt-3 pb-3 border-b border-gray-100">
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${filters.category ? "text-gray-400" : "text-gray-300"}`}>Model</p>
                {!filters.category ? (
                  <p className="text-xs text-gray-400 italic">Select a make first</p>
                ) : filteredSubCategories.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No models for this make</p>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFilters(f => ({ ...f, subCategory: "" }))}
                      className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left ${!filters.subCategory ? "bg-wine text-white border-wine" : "bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300"}`}
                    >Any</button>
                    {filteredSubCategories.map((s: any) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setFilters(f => ({ ...f, subCategory: s.name }))}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left truncate ${filters.subCategory === s.name ? "bg-wine text-white border-wine" : "bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300"}`}
                      >{s.name}</button>
                    ))}
                  </div>
                )}
              </div>

              {/* Year */}
              <div className="px-4 pt-3 pb-4">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Year</p>
                <div className="grid grid-cols-5 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilters(f => ({ ...f, year: "" }))}
                    className={`col-span-2 px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors ${!filters.year ? "bg-wine text-white border-wine" : "bg-gray-50 text-gray-600 border-gray-200"}`}
                  >Any year</button>
                  {YEARS.map(y => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setFilters(f => ({ ...f, year: y }))}
                      className={`px-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${filters.year === y ? "bg-wine text-white border-wine" : "bg-gray-50 text-gray-600 border-gray-200"}`}
                    >{y}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-2 px-4 py-3 border-t border-gray-100 bg-gray-50">
              <button
                type="button"
                onClick={() => clearFilters()}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 bg-white active:scale-95 transition-all"
              >Clear</button>
              <button
                type="button"
                onClick={() => { applyInlineFilter(); setShowFilterDropdown(false); }}
                className="flex-[2] py-2.5 rounded-xl bg-wine text-white text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Search className="h-4 w-4" />
                Search{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="bg-white w-72 h-full flex flex-col shadow-xl" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="h-10 overflow-hidden rounded bg-black">
                  <img
                    src="/logo-gold-standard-cars.png"
                    alt="Gold Standard Cars"
                    className="h-full w-auto object-contain"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 leading-tight">Gold Standard</p>
                  <p className="text-[10px] text-gray-400">24 hr delivery · Kenya</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="h-8 w-8 text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Categories */}
            <div className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5 scrollbar-hide">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] px-3 mb-2">Categories</p>
              {categoriesLoading ? (
                <div className="flex items-center gap-2 px-3 py-3">
                  <LoadingWine size="sm" />
                  <span className="text-sm text-gray-400">Loading…</span>
                </div>
              ) : categoriesError ? (
                <div className="px-3 py-3 text-sm text-red-500">Error loading categories</div>
              ) : (
                categories.map((category) => (
                  <Link
                    key={category.path}
                    to={category.path}
                    className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${
                      isActiveCategory(category.path)
                        ? "bg-wine/10 text-wine"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {isActiveCategory(category.path) && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-wine rounded-full" />
                    )}
                    {category.name}
                  </Link>
                ))
              )}
            </div>

            {/* Bottom strip */}
            <div className="px-4 py-4 border-t border-gray-100 space-y-3">
              <a href="tel:+254725069988" className="flex items-center gap-2 text-sm text-gray-500 hover:text-wine transition-colors">
                <Phone className="h-4 w-4" />
                <span>0725 069988</span>
              </a>
              <a href="tel:+254727309518" className="flex items-center gap-2 text-sm text-gray-500 hover:text-wine transition-colors">
                <Phone className="h-4 w-4" />
                <span>0727 309518</span>
              </a>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <MapPin className="h-4 w-4" />
                <span>Nairobi, Kenya</span>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-2">Search</p>
                <div className="relative">
                  <form onSubmit={handleSearch} className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search drinks..."
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onKeyDown={handleKeyDown}
                      className="w-full pl-9 pr-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-1 focus:ring-wine/40 focus:border-wine/40"
                    />
                    </form>
                    
                    {/* Mobile Search Suggestions Dropdown */}
                    {showSuggestions && searchQuery.length > 0 && (
                      <div 
                        ref={suggestionsRef}
                        onMouseDown={e => e.stopPropagation()}
                        className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto"
                      >
                        {suggestionsLoading ? (
                          <div className="p-3 text-center text-gray-500">
                            <LoadingWine size="sm" />
                            <span className="ml-2 text-sm">Searching...</span>
                          </div>
                        ) : (uniqueBrands.length > 0 || searchSuggestions.length > 0) ? (
                          <div className="py-1">
                            {/* Brands Section - Upper */}
                            {uniqueBrands.length > 0 && (
                              <>
                                <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">
                                  Brands
                                </div>
                                {uniqueBrands.map((brand) => (
                                  <button
                                    key={brand}
                                    onClick={() => handleBrandClick(brand)}
                                    className="w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors flex items-center gap-2"
                                  >
                                    <div className="w-8 h-8 rounded-full bg-wine/10 flex items-center justify-center">
                                      <span className="text-wine font-semibold text-xs">
                                        {brand.charAt(0).toUpperCase()}
                                      </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-gray-900 text-sm truncate">
                                        {brand}
                                      </div>
                                      <div className="text-xs text-gray-500">
                                        View all products
                                      </div>
                                    </div>
                                  </button>
                                ))}
                                <div className="border-t my-1"></div>
                              </>
                            )}
                            
                            {/* Products Section - Lower */}
                            {searchSuggestions.length > 0 && (
                              <>
                                {uniqueBrands.length > 0 && (
                                  <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                    Products
                                  </div>
                                )}
                                {searchSuggestions.slice(0, 5).map((product, index) => (
                                  <Link
                                    key={product.id}
                                    to={`/product/${productSlug(product)}`}
                                    onClick={() => { setSearchQuery(""); setShowSuggestions(false); setIsMobileMenuOpen(false); }}
                                    className={`w-full px-3 py-2 text-left hover:bg-gray-50 transition-colors flex items-center gap-2 ${
                                      index === selectedSuggestionIndex ? 'bg-gray-100' : ''
                                    }`}
                                  >
                                    <img
                                      src={product.image || '/placeholder-product.jpg'}
                                      alt={product.name}
                                      className="w-8 h-8 object-contain rounded"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-gray-900 text-sm truncate">
                                        {product.name}
                                      </div>
                                      <div className="text-xs text-gray-500 truncate">
                                        {product.brand}
                                      </div>
                                      <div className="text-xs font-semibold text-wine">
                                        {getDisplayPrice(product)}
                                      </div>
                                    </div>
                                  </Link>
                                ))}
                                {searchSuggestions.length > 5 && (
                                  <div className="px-3 py-1 text-xs text-gray-500 border-t">
                                    And {searchSuggestions.length - 5} more results...
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="p-3 text-center text-gray-500 text-sm">
                            No products found for "{searchQuery}"
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default Navigation;

