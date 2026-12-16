import { useMemo, useState, useEffect, useCallback, memo } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { VehicleCard } from "@/components/VehicleCard";
import { useProducts, useCategories, useSubCategories } from "@/hooks/useApi";
import { X, Car, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";

const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Pickup Truck", "Coupe", "Van", "Minibus", "Wagon"];
const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"];
const TRANSMISSIONS = ["Automatic", "Manual"];
const CONDITIONS = ["Brand New", "Foreign Used", "Locally Used"];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1999 }, (_, i) => String(CURRENT_YEAR - i));

const FILTER_LABELS: Record<string, string> = {
  category: "Make", subCategory: "Model", year: "Year",
  yearMin: "Year From", yearMax: "Year To",
  priceMin: "Price From", priceMax: "Price To",
  fuel: "Fuel", transmission: "Transmission",
  condition: "Condition", bodyType: "Body Type",
};

// ── Extracted so cursor state never re-renders the page ──────────────────────
const CursorGlow = memo(() => {
  const [cursor, setCursor] = useState({ x: -200, y: -200 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => { setCursor({ x: e.clientX, y: e.clientY }); setVisible(true); };
    const hide = () => setVisible(false);
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseleave", hide);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseleave", hide); };
  }, []);

  return (
    <div className="pointer-events-none fixed z-[9999] transition-opacity duration-300" style={{ opacity: visible ? 1 : 0 }}>
      <div
        className="absolute rounded-full blur-2xl"
        style={{
          width: 180, height: 180,
          background: "radial-gradient(circle, rgba(255,220,80,0.45) 0%, rgba(220,50,50,0.25) 60%, transparent 100%)",
          transform: `translate(${cursor.x - 90}px, ${cursor.y - 90}px)`,
          transition: "transform 0.15s ease-out",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 10, height: 10,
          background: "radial-gradient(circle, #fff 0%, #ffd700 60%)",
          boxShadow: "0 0 8px 3px rgba(255,215,0,0.8)",
          transform: `translate(${cursor.x - 5}px, ${cursor.y - 5}px)`,
          transition: "transform 0.05s linear",
        }}
      />
    </div>
  );
});

// ── Section accordion ────────────────────────────────────────────────────────
function Section({ title, children, defaultOpen = true, collapsible = true }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean; collapsible?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        type="button"
        onClick={collapsible ? () => setOpen(o => !o) : undefined}
        className={`flex items-center justify-between w-full py-3 text-sm font-semibold text-gray-800 ${collapsible ? "hover:text-gray-900 cursor-pointer" : "cursor-default"}`}
      >
        {title}
        {collapsible && (open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />)}
      </button>
      {(open || !collapsible) && <div className="pb-3">{children}</div>}
    </div>
  );
}

// ── Filter panel — defined OUTSIDE Vehicles so React never remounts it ───────
type LocalFilters = {
  category: string; subCategory: string;
  yearMin: string; yearMax: string;
  priceMin: string; priceMax: string;
  bodyTypes: string[]; fuels: string[]; transmissions: string[]; conditions: string[];
};

type FilterPanelProps = {
  local: LocalFilters;
  setLocal: React.Dispatch<React.SetStateAction<LocalFilters>>;
  categories: any[];
  availableModels: any[];
  toggleMulti: (key: "bodyTypes" | "fuels" | "transmissions" | "conditions", value: string) => void;
  applyFilters: () => void;
  clearAll: () => void;
};

const FilterPanel = memo(({
  local, setLocal, categories, availableModels, toggleMulti, applyFilters, clearAll,
}: FilterPanelProps) => (
  <div className="space-y-0">
    <Section title="Make" defaultOpen={false}>
      <div className="space-y-1">
        <button type="button" onClick={() => setLocal(p => ({ ...p, category: "", subCategory: "" }))}
          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!local.category ? "bg-yellow-500/10 text-yellow-700 font-semibold" : "text-gray-600 hover:bg-gray-50"}`}>
          Any Make
        </button>
        {categories.filter((c: any) => c.isActive).map((c: any) => (
          <button key={c.id} type="button" onClick={() => setLocal(p => ({ ...p, category: c.name, subCategory: "" }))}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${local.category === c.name ? "bg-yellow-500/10 text-yellow-700 font-semibold" : "text-gray-600 hover:bg-gray-50"}`}>
            {c.name}
          </button>
        ))}
      </div>
    </Section>

    <Section title="Model">
      {!local.category ? (
        <p className="text-xs text-gray-400 italic px-1">Select a make first</p>
      ) : availableModels.length === 0 ? (
        <p className="text-xs text-gray-400 italic px-1">No models for this make</p>
      ) : (
        <div className="space-y-1">
          <button type="button" onClick={() => setLocal(p => ({ ...p, subCategory: "" }))}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!local.subCategory ? "bg-yellow-500/10 text-yellow-700 font-semibold" : "text-gray-600 hover:bg-gray-50"}`}>
            Any Model
          </button>
          {availableModels.map((s: any) => (
            <button key={s.id} type="button" onClick={() => setLocal(p => ({ ...p, subCategory: s.name }))}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${local.subCategory === s.name ? "bg-yellow-500/10 text-yellow-700 font-semibold" : "text-gray-600 hover:bg-gray-50"}`}>
              {s.name}
            </button>
          ))}
        </div>
      )}
    </Section>

    <Section title="Year">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[11px] text-gray-400 uppercase tracking-wide font-semibold mb-1 block">From</label>
          <select value={local.yearMin} onChange={e => setLocal(p => ({ ...p, yearMin: e.target.value }))}
            className="w-full px-2.5 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white">
            <option value="">Any</option>
            {YEARS.slice().reverse().map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[11px] text-gray-400 uppercase tracking-wide font-semibold mb-1 block">To</label>
          <select value={local.yearMax} onChange={e => setLocal(p => ({ ...p, yearMax: e.target.value }))}
            className="w-full px-2.5 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white">
            <option value="">Any</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
    </Section>

    <Section title="Price (KES)" defaultOpen={false}>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[11px] text-gray-400 uppercase tracking-wide font-semibold mb-1 block">Min</label>
          <input type="number" placeholder="0" value={local.priceMin}
            onChange={e => setLocal(p => ({ ...p, priceMin: e.target.value }))}
            className="w-full px-2.5 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
        </div>
        <div>
          <label className="text-[11px] text-gray-400 uppercase tracking-wide font-semibold mb-1 block">Max</label>
          <input type="number" placeholder="Any" value={local.priceMax}
            onChange={e => setLocal(p => ({ ...p, priceMax: e.target.value }))}
            className="w-full px-2.5 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400" />
        </div>
      </div>
    </Section>

    <Section title="Body Type" defaultOpen={false}>
      <div className="flex flex-wrap gap-1.5">
        {BODY_TYPES.map(t => (
          <button key={t} type="button" onClick={() => toggleMulti("bodyTypes", t)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${local.bodyTypes.includes(t) ? "bg-yellow-500 border-yellow-500 text-black" : "bg-white border-gray-200 text-gray-600 hover:border-yellow-400"}`}>
            {t}
          </button>
        ))}
      </div>
    </Section>

    <Section title="Fuel Type" defaultOpen={false}>
      <div className="flex flex-wrap gap-1.5">
        {FUEL_TYPES.map(t => (
          <button key={t} type="button" onClick={() => toggleMulti("fuels", t)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${local.fuels.includes(t) ? "bg-yellow-500 border-yellow-500 text-black" : "bg-white border-gray-200 text-gray-600 hover:border-yellow-400"}`}>
            {t}
          </button>
        ))}
      </div>
    </Section>

    <Section title="Transmission" defaultOpen={false}>
      <div className="flex flex-wrap gap-1.5">
        {TRANSMISSIONS.map(t => (
          <button key={t} type="button" onClick={() => toggleMulti("transmissions", t)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${local.transmissions.includes(t) ? "bg-yellow-500 border-yellow-500 text-black" : "bg-white border-gray-200 text-gray-600 hover:border-yellow-400"}`}>
            {t}
          </button>
        ))}
      </div>
    </Section>

    <Section title="Condition" defaultOpen={false}>
      <div className="flex flex-wrap gap-1.5">
        {CONDITIONS.map(t => (
          <button key={t} type="button" onClick={() => toggleMulti("conditions", t)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${local.conditions.includes(t) ? "bg-yellow-500 border-yellow-500 text-black" : "bg-white border-gray-200 text-gray-600 hover:border-yellow-400"}`}>
            {t}
          </button>
        ))}
      </div>
    </Section>

    <div className="flex gap-2 pt-3">
      <button type="button" onClick={clearAll}
        className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
        Clear
      </button>
      <button type="button" onClick={applyFilters}
        className="flex-[2] py-2.5 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-black text-sm font-semibold transition-colors">
        Apply Filters
      </button>
    </div>
  </div>
));

// ── Memoised card grid ────────────────────────────────────────────────────────
const VehicleGrid = memo(({ products }: { products: any[] }) => (
  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
    {products.map((product: any) => (
      <VehicleCard key={product.id} product={product} />
    ))}
  </div>
));

// ── Page ─────────────────────────────────────────────────────────────────────
export default function Vehicles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { data: products, loading } = useProducts();
  const { data: rawCategories } = useCategories();
  const { data: rawSubcategories } = useSubCategories();

  const categories: any[] = (rawCategories as any[]) ?? [];
  const allSubcategories: any[] = (rawSubcategories as any[]) ?? [];

  const [local, setLocal] = useState<LocalFilters>({
    category: searchParams.get("category") ?? "",
    subCategory: searchParams.get("subCategory") ?? "",
    yearMin: searchParams.get("yearMin") ?? "",
    yearMax: searchParams.get("yearMax") ?? "",
    priceMin: searchParams.get("priceMin") ?? "",
    priceMax: searchParams.get("priceMax") ?? "",
    bodyTypes: searchParams.get("bodyType")?.split(",").filter(Boolean) ?? [],
    fuels: searchParams.get("fuel")?.split(",").filter(Boolean) ?? [],
    transmissions: searchParams.get("transmission")?.split(",").filter(Boolean) ?? [],
    conditions: searchParams.get("condition")?.split(",").filter(Boolean) ?? [],
  });

  // Keep local in sync when URL params change externally (e.g. nav bar filter)
  useEffect(() => {
    setLocal({
      category: searchParams.get("category") ?? "",
      subCategory: searchParams.get("subCategory") ?? "",
      yearMin: searchParams.get("yearMin") ?? "",
      yearMax: searchParams.get("yearMax") ?? "",
      priceMin: searchParams.get("priceMin") ?? "",
      priceMax: searchParams.get("priceMax") ?? "",
      bodyTypes: searchParams.get("bodyType")?.split(",").filter(Boolean) ?? [],
      fuels: searchParams.get("fuel")?.split(",").filter(Boolean) ?? [],
      transmissions: searchParams.get("transmission")?.split(",").filter(Boolean) ?? [],
      conditions: searchParams.get("condition")?.split(",").filter(Boolean) ?? [],
    });
  }, [searchParams]);

  const selectedCategory = useMemo(
    () => categories.find((c: any) => c.name.toLowerCase() === local.category.toLowerCase()),
    [categories, local.category]
  );
  const availableModels = useMemo(
    () => selectedCategory
      ? allSubcategories.filter((s: any) => s.categoryId === selectedCategory.id && s.isActive)
      : [],
    [allSubcategories, selectedCategory]
  );

  const toggleMulti = useCallback((key: "bodyTypes" | "fuels" | "transmissions" | "conditions", value: string) => {
    setLocal(prev => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter(v => v !== value) : [...prev[key], value],
    }));
  }, []);

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (local.category) params.set("category", local.category);
    if (local.subCategory) params.set("subCategory", local.subCategory);
    if (local.yearMin) params.set("yearMin", local.yearMin);
    if (local.yearMax) params.set("yearMax", local.yearMax);
    if (local.priceMin) params.set("priceMin", local.priceMin);
    if (local.priceMax) params.set("priceMax", local.priceMax);
    if (local.bodyTypes.length) params.set("bodyType", local.bodyTypes.join(","));
    if (local.fuels.length) params.set("fuel", local.fuels.join(","));
    if (local.transmissions.length) params.set("transmission", local.transmissions.join(","));
    if (local.conditions.length) params.set("condition", local.conditions.join(","));
    setSearchParams(params);
    setMobileFiltersOpen(false);
  }, [local, setSearchParams]);

  const clearAll = useCallback(() => {
    setLocal({ category: "", subCategory: "", yearMin: "", yearMax: "", priceMin: "", priceMax: "", bodyTypes: [], fuels: [], transmissions: [], conditions: [] });
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    searchParams.forEach((v, k) => { if (FILTER_LABELS[k] && v) n++; });
    return n;
  }, [searchParams]);

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; value: string }[] = [];
    searchParams.forEach((value, key) => {
      if (FILTER_LABELS[key] && value) chips.push({ key, label: FILTER_LABELS[key], value });
    });
    return chips;
  }, [searchParams]);

  const removeChip = useCallback((key: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    setSearchParams(next);
    setLocal(prev => ({
      ...prev,
      category: key === "category" ? "" : prev.category,
      subCategory: key === "subCategory" ? "" : prev.subCategory,
      yearMin: key === "yearMin" ? "" : prev.yearMin,
      yearMax: key === "yearMax" ? "" : prev.yearMax,
      priceMin: key === "priceMin" ? "" : prev.priceMin,
      priceMax: key === "priceMax" ? "" : prev.priceMax,
      bodyTypes: key === "bodyType" ? [] : prev.bodyTypes,
      fuels: key === "fuel" ? [] : prev.fuels,
      transmissions: key === "transmission" ? [] : prev.transmissions,
      conditions: key === "condition" ? [] : prev.conditions,
    }));
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    if (!products) return [];
    const category = searchParams.get("category")?.toLowerCase();
    const subCategory = searchParams.get("subCategory")?.toLowerCase();
    const yearMin = searchParams.get("yearMin");
    const yearMax = searchParams.get("yearMax");
    const priceMin = searchParams.get("priceMin");
    const priceMax = searchParams.get("priceMax");
    const fuels = searchParams.get("fuel")?.toLowerCase().split(",").filter(Boolean) ?? [];
    const transmissions = searchParams.get("transmission")?.toLowerCase().split(",").filter(Boolean) ?? [];
    const conditions = searchParams.get("condition")?.toLowerCase().split(",").filter(Boolean) ?? [];
    const bodyTypes = searchParams.get("bodyType")?.toLowerCase().split(",").filter(Boolean) ?? [];

    return (products as any[]).filter((p: any) => {
      if (category && p.category?.name?.toLowerCase() !== category) return false;
      if (subCategory && p.subcategory?.name?.toLowerCase() !== subCategory) return false;
      if (yearMin && p.year && Number(p.year) < Number(yearMin)) return false;
      if (yearMax && p.year && Number(p.year) > Number(yearMax)) return false;
      if (priceMin) { const price = p.skus?.[0]?.price ?? p.price ?? 0; if (Number(price) < Number(priceMin)) return false; }
      if (priceMax) { const price = p.skus?.[0]?.price ?? p.price ?? 0; if (Number(price) > Number(priceMax)) return false; }
      if (fuels.length && p.fuel && !fuels.includes(p.fuel.toLowerCase())) return false;
      if (transmissions.length && p.transmission && !transmissions.includes(p.transmission.toLowerCase())) return false;
      if (conditions.length && p.condition && !conditions.includes(p.condition.toLowerCase())) return false;
      if (bodyTypes.length && p.bodyType && !bodyTypes.includes(p.bodyType.toLowerCase())) return false;
      return true;
    });
  }, [products, searchParams]);

  const filterPanelProps: FilterPanelProps = {
    local, setLocal, categories, availableModels, toggleMulti, applyFilters, clearAll,
  };

  return (
    <>
      <Helmet>
        <title>Cars for Sale in Nairobi Kenya | New & Used Vehicles — Gold Standard Cars</title>
        <meta name="description" content="Browse new and pre-owned vehicles for sale at Gold Standard Cars, Nairobi. SUVs, sedans, luxury cars & pickups. Filter by make, model, year and price. Visit our showroom on Ngong Road." />
        <meta name="keywords" content="cars for sale Nairobi, used cars Kenya, new cars Nairobi, SUV for sale Kenya, sedan for sale Nairobi, buy car Kenya, vehicle for sale Nairobi, affordable cars Kenya, car prices Kenya, buy used car Nairobi" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="geo.region" content="KE-110" />
        <meta name="geo.placename" content="Nairobi, Kenya" />
        <link rel="canonical" href="https://www.goldstandardcars.co.ke/vehicles" />
        <meta property="og:title" content="Cars for Sale in Nairobi | New & Used Vehicles — Gold Standard Cars" />
        <meta property="og:description" content="Browse our full inventory of new and pre-owned vehicles. SUVs, sedans, luxury cars and pickups. Filter by make, model, year and price." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.goldstandardcars.co.ke/vehicles" />
        <meta property="og:image" content="https://www.goldstandardcars.co.ke/logo.png" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Cars for Sale in Nairobi | Gold Standard Cars" />
        <meta name="twitter:description" content="New and pre-owned vehicles in Nairobi. SUVs, sedans, luxury cars & pickups. Filter by make, model, year and price." />
      </Helmet>

      <CursorGlow />

      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navigation />

        <div className="flex-1 flex min-h-0">
          {/* Sidebar — sticky, full height */}
          <aside className="hidden md:flex flex-col w-52 lg:w-60 shrink-0 border-r border-gray-200 bg-white sticky top-0 h-screen overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-yellow-500" />
                Filters
              </h2>
              {activeFilterCount > 0 && (
                <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 font-medium">
                  Clear all
                </button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterPanel {...filterPanelProps} />
            </div>
          </aside>

          {/* Mobile filter drawer */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-[200] md:hidden">
              <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
              <div className="absolute left-0 top-0 bottom-0 w-[85vw] max-w-xs bg-white shadow-2xl flex flex-col" style={{ height: '100dvh' }}>
                <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                  <h2 className="font-bold text-gray-900 flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-yellow-500" />
                    Filters
                  </h2>
                  <button onClick={() => setMobileFiltersOpen(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto px-4 py-2">
                  <FilterPanel {...filterPanelProps} />
                </div>
              </div>
            </div>
          )}

          {/* Main content */}
          <main className="flex-1 min-w-0 px-4 sm:px-6 py-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Browse Vehicles</h1>
                {!loading && (
                  <p className="text-sm text-gray-500 mt-0.5">
                    {filtered.length} {filtered.length === 1 ? "vehicle" : "vehicles"} found
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(v => !v)}
                className="md:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-yellow-500 text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {activeChips.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {activeChips.map(({ key, label, value }) => (
                  <span key={key} className="inline-flex items-center gap-1 bg-gray-900 text-white text-xs font-medium px-3 py-1.5 rounded-full">
                    <span className="text-white/60">{label}:</span> {value}
                    <button onClick={() => removeChip(key)} className="ml-1 hover:text-yellow-300 transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 font-medium px-2">
                  Clear all
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-yellow-100" />
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-yellow-500 animate-spin" />
                </div>
                <p className="text-sm text-gray-500 font-medium">Loading vehicles…</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Car size={56} className="text-gray-300 mb-4" />
                <h2 className="text-lg font-semibold text-gray-700 mb-1">No vehicles found</h2>
                <p className="text-sm text-gray-500 mb-6">Try adjusting or clearing your filters.</p>
                <button onClick={clearAll} className="text-sm font-medium text-white bg-black hover:bg-gray-800 px-5 py-2.5 rounded-full transition-colors">
                  Clear Filters
                </button>
              </div>
            ) : (
              <VehicleGrid products={filtered} />
            )}
          </main>
        </div>

        <Footer />
      </div>
    </>
  );
}
