import { useState, useEffect, useMemo, useCallback, memo, lazy, Suspense } from "react";
import { productSlug } from "@/lib/utils";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import { ArrowRight, Phone, MapPin } from "lucide-react";
import { useProducts, useFeaturedProducts, useCategories, useSearchProductsDebounced, useSliders, useNewArrivals, useBlogs } from "@/hooks/useApi";
import { formatPrice } from "@/data/products";
import { stripHtml } from "@/lib/blogContent";
import { BlogPost } from "@/services/api";
import { LoadingWave, LoadingWine, LoadingNetworkError } from "@/components/ui/lottie-loader";
import { useNetworkStatus, isNetworkError } from "@/hooks/useNetworkStatus";
import { ProductGridCardActions } from "@/components/ProductGridCardActions";
import { VehicleCard } from "@/components/VehicleCard";

// Lazy load heavy components
const LazyProductCard = lazy(() => import("@/components/ui/product-card").then(module => ({ default: module.ProductCard })));

const wineImage = "/wine-bottle.jpg";
const beerImage = "/beer-bottles.jpg";
const whiskeyImage = "/whiskey-bottle.jpg";

// Maps a category name to a curated shelf icon; falls back to the category's own image if unmatched
const CATEGORY_ICON_MAP: Record<string, string> = {
  beer: "/cat/beer.webp",
  wine: "/cat/wine.webp",
  whiskey: "/cat/whiskey.webp",
  whisky: "/cat/whiskey.webp",
  vodka: "/cat/vodka.webp",
  rum: "/cat/rum.webp",
  gin: "/cat/gin.webp",
  tequila: "/cat/tequila.webp",
  liqueur: "/cat/liq.webp",
  liqueurs: "/cat/liq.webp",
};

const getCategoryIcon = (category: { name: string; image?: string }) => {
  // DB image takes priority; fall back to static map, then placeholder
  return category.image || CATEGORY_ICON_MAP[category.name.toLowerCase()] || "/placeholder-product.jpg";
};

const Home = memo(() => {
  const location = useLocation();
  const navigate = useNavigate();
  const siteUrl = useMemo(() => {
    const configuredUrl = import.meta.env.VITE_SITE_URL?.trim();
    if (configuredUrl) {
      return configuredUrl.replace(/\/+$/, '');
    }
    return window.location.origin.replace(/\/+$/, '');
  }, []);
  const canonicalUrl = `${siteUrl}/`;
  
  // Read search query from URL parameters
  const urlSearchParams = new URLSearchParams(location.search);
  const urlSearchQuery = urlSearchParams.get('search') || '';
  
  const [searchQuery, setSearchQuery] = useState(urlSearchQuery);
  const { addToCart } = useCart();
  const { isOnline } = useNetworkStatus();

  // Custom cursor tracking
  const [cursor, setCursor] = useState({ x: -200, y: -200 });
  const [cursorVisible, setCursorVisible] = useState(false);
  useEffect(() => {
    const move = (e: MouseEvent) => { setCursor({ x: e.clientX, y: e.clientY }); setCursorVisible(true); };
    const hide = () => setCursorVisible(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseleave', hide);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseleave', hide); };
  }, []);

  // Slider state
  const [activeSlide, setActiveSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Priority data fetching - load critical data first
  const { data: sliders } = useSliders();
  const { data: categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const { data: featuredProducts, loading: featuredLoading, error: featuredError } = useFeaturedProducts();
  
  // Secondary data - load after critical data
  const { data: allProducts, error: productsError } = useProducts();
  const { data: newArrivals, loading: newArrivalsLoading } = useNewArrivals();
  const { data: blogPosts } = useBlogs();
  
  // Search only when needed
  const { data: searchResults } = useSearchProductsDebounced(
    searchQuery.length > 2 ? searchQuery : '', 
    300
  );

  // Auto-advance slider every 5 seconds
  useEffect(() => {
    if (!sliders || sliders.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % sliders.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [sliders]);

  // Helper function to check DB offer flag (supports number/string/boolean shapes)
  const isProductOnOffer = useCallback((product: any) => {
    const offerFlag = product?.isOnOffer;
    return offerFlag === 1 || offerFlag === "1" || offerFlag === true;
  }, []);

  // Helper function to get best discount percentage from SKUs only
  const getBestDiscountFromSKU = useCallback((product: any) => {
    let maxDiscount = 0;
    
    // Only check SKU discounts
    if (product.skus && product.skus.length > 0) {
      product.skus.forEach((sku: any) => {
        if (sku.originalPrice && sku.originalPrice > sku.price) {
          const discount = ((sku.originalPrice - sku.price) / sku.originalPrice) * 100;
          if (discount > maxDiscount) {
            maxDiscount = discount;
          }
        }
      });
    }
    
    return maxDiscount;
  }, []);

  const offersOfTheWeek = useMemo(() =>
    (allProducts as any[])?.filter(product =>
      product && isProductOnOffer(product)
    ).slice(0, 12) || [],
    [allProducts, isProductOnOffer]
  );

  const heroCategories = useMemo(() => (categories as any[])?.slice(0, 6) || [], [categories]);

  // Get all unique brands from products
  const allBrands = useMemo(() => {
    if (!allProducts || !Array.isArray(allProducts)) return [];
    const brands = new Set<string>();
    (allProducts as any[]).forEach((product: any) => {
      if (product.brand) {
        brands.add(product.brand.toLowerCase());
      }
    });
    return Array.from(brands);
  }, [allProducts]);

  // Shop by Brand: expand/collapse state per category group
  const [expandedBrandCats, setExpandedBrandCats] = useState<Record<string, boolean>>({});

  // Brands grouped by category for the Shop by Brand section, most popular first
  const brandsByCategory = useMemo(() => {
    if (!allProducts || !Array.isArray(allProducts)) return [];
    const groups = new Map<string, Map<string, { name: string; count: number }>>();
    (allProducts as any[]).forEach((product: any) => {
      if (!product.brand) return;
      const catName = typeof product.category === 'object'
        ? product.category?.name
        : product.category;
      if (!catName) return;
      if (!groups.has(catName)) groups.set(catName, new Map());
      const brands = groups.get(catName)!;
      const key = product.brand.toLowerCase();
      if (!brands.has(key)) brands.set(key, { name: product.brand, count: 0 });
      brands.get(key)!.count++;
    });
    const priority = ["whisky", "champagne", "cognac", "vodka", "brandy", "wine", "beer", "gin", "rum", "tequila", "liqueur"];
    const rank = (category: string) => {
      const idx = priority.findIndex((p) => category.toLowerCase().includes(p));
      return idx === -1 ? 99 : idx;
    };
    return Array.from(groups.entries())
      .map(([category, brands]) => ({
        category,
        brands: Array.from(brands.values())
          .sort((a, b) => b.count - a.count)
          .map((b) => b.name),
      }))
      .filter((group) => group.brands.length > 0)
      .sort((a, b) => rank(a.category) - rank(b.category) || a.category.localeCompare(b.category));
  }, [allProducts]);

  // Check if search query exactly matches a brand name
  const isBrandSearch = useMemo(() => {
    if (!searchQuery) return false;
    const lowerQuery = searchQuery.toLowerCase().trim();
    return allBrands.includes(lowerQuery);
  }, [searchQuery, allBrands]);

  // Filter products by exact brand if it's a brand search
  const brandFilteredProducts = useMemo(() => {
    if (!isBrandSearch || !allProducts) return [];
    const lowerQuery = searchQuery.toLowerCase().trim();
    return (allProducts as any[]).filter((product: any) => 
      product.brand && product.brand.toLowerCase() === lowerQuery
    );
  }, [isBrandSearch, searchQuery, allProducts]);

  // Get the actual brand name (with proper casing) from filtered products
  const brandName = useMemo(() => {
    if (!isBrandSearch || brandFilteredProducts.length === 0) return null;
    return brandFilteredProducts[0]?.brand || searchQuery;
  }, [isBrandSearch, brandFilteredProducts, searchQuery]);

  const displayProducts = useMemo(() => {
    if (!searchQuery) {
      return (featuredProducts as any[])?.slice(0, 12) || [];
    }
    
    // If it's an exact brand match, show all products from that brand
    if (isBrandSearch) {
      return (brandFilteredProducts as any[])?.slice(0, 12) || [];
    }
    
    // Otherwise, use search results
    return (searchResults as any[])?.slice(0, 12) || [];
  }, [searchQuery, searchResults, featuredProducts, isBrandSearch, brandFilteredProducts]);

  // Memoized helper function to safely filter products by category
  const filterProductsByCategory = useCallback((products: any[], categoryName: string) => {
    if (!products || !Array.isArray(products)) return [];
    return products.filter(p => 
      p && 
      p.category && 
      typeof p.category === 'string' && 
      p.category.toLowerCase().includes(categoryName.toLowerCase())
    );
  }, []);

  // Generate enhanced structured data for the website - MUST be before early returns
  const structuredData = useMemo(() => {
    return {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Gold Standard Cars - Premium Car Dealership in Nairobi, Kenya",
      "alternateName": "Gold Standard Cars",
      "description": "Gold Standard Cars is Nairobi's premier car dealership offering new and pre-owned vehicles. Browse Mercedes-Benz, Porsche, Nissan and more. Visit our showroom on Ngong Road, Nairobi.",
      "url": "https://www.goldstandardcars.co.ke/",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://www.goldstandardcars.co.ke/vehicles?search={search_term_string}"
        },
        "query-input": "required name=search_term_string"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Gold Standard Cars",
        "url": canonicalUrl,
        "logo": {
          "@type": "ImageObject",
          "url": `${siteUrl}/logo.png`,
          "width": 512,
          "height": 512
        }
      },
      "inLanguage": "en-KE",
      "isAccessibleForFree": true
    };
  }, [canonicalUrl, siteUrl]);

  const organizationData = useMemo(() => {
    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Gold Standard Cars",
      "legalName": "Gold Standard Cars",
      "description": "Premium car dealership in Nairobi, Kenya. We sell new and pre-owned vehicles including sedans, SUVs, luxury cars, and pickups. NTSA transfer assistance and nationwide delivery available.",
      "url": canonicalUrl,
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/logo.png`,
        "width": 512,
        "height": 512
      },
      "image": `${siteUrl}/logo.png`,
      "contactPoint": [
        {
          "@type": "ContactPoint",
          "telephone": "+254725069988",
          "contactType": "sales",
          "availableLanguage": ["English", "Swahili"],
          "areaServed": "KE",
          "hoursAvailable": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
            "opens": "08:00",
            "closes": "18:00"
          }
        },
        {
          "@type": "ContactPoint",
          "telephone": "+254727309518",
          "contactType": "customer service",
          "availableLanguage": ["English", "Swahili"],
          "areaServed": "KE"
        }
      ],
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Ngong Road",
        "addressCountry": "KE",
        "addressLocality": "Nairobi",
        "addressRegion": "Nairobi County"
      },
      "sameAs": [
        "https://www.facebook.com/goldstandardcars",
        "https://www.instagram.com/goldstandardcars",
        "https://x.com/goldstandardcars"
      ],
      "areaServed": {
        "@type": "Country",
        "name": "Kenya"
      },
      "knowsAbout": [
        "Car Dealership",
        "Used Cars Kenya",
        "New Cars Nairobi",
        "NTSA Logbook Transfer",
        "Luxury Vehicles Kenya",
        "SUV Sales Nairobi"
      ]
    };
  }, [canonicalUrl, siteUrl]);

  const localBusinessData = useMemo(() => {
    return {
      "@context": "https://schema.org",
      "@type": "AutoDealer",
      "@id": `${canonicalUrl}#dealer`,
      "name": "Gold Standard Cars",
      "alternateName": ["Gold Standard Cars Nairobi", "Gold Standard Car Dealership Kenya"],
      "slogan": "Redefine Luxury Driving",
      "description": "Premium car dealership in Nairobi, Kenya. Buy new and pre-owned vehicles — sedans, SUVs, luxury cars, and pickups. We handle NTSA logbook transfer, valuation, and registration. Visit our showroom on Ngong Road.",
      "keywords": "car dealer Nairobi, used cars Kenya, buy car Nairobi, car dealership Kenya, second hand cars Nairobi, SUV for sale Kenya, luxury cars Nairobi, Mercedes Benz Kenya, Nissan dealer Nairobi, Porsche Kenya",
      "url": canonicalUrl,
      "image": `${siteUrl}/logo.png`,
      "logo": `${siteUrl}/logo.png`,
      "telephone": "+254725069988",
      "email": "goldstandardcars2000@gmail.com",
      "priceRange": "KES 500,000 – KES 15,000,000",
      "currenciesAccepted": "KES",
      "paymentAccepted": "Cash, M-Pesa, Bank Transfer",
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
          "opens": "08:00",
          "closes": "18:00"
        }
      ],
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": -1.2921,
        "longitude": 36.8219
      },
      "hasMap": "https://maps.google.com/maps?q=Gold+Standard+Cars+Ngong+Road+Nairobi",
      "areaServed": [
        { "@type": "City", "name": "Nairobi" },
        { "@type": "Country", "name": "Kenya" }
      ],
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Ngong Road",
        "addressCountry": "KE",
        "addressLocality": "Nairobi",
        "addressRegion": "Nairobi County"
      },
      "makesOffer": [
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "New Vehicle Sales Nairobi" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Pre-Owned Vehicle Sales Kenya" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "NTSA Logbook Transfer Assistance" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Vehicle Test Drive Nairobi" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Nationwide Vehicle Delivery Kenya" } }
      ],
      "sameAs": [
        "https://www.facebook.com/goldstandardcars",
        "https://www.instagram.com/goldstandardcars",
        "https://x.com/goldstandardcars"
      ]
    };
  }, [canonicalUrl, siteUrl]);

  // Enhanced ItemList structured data for featured products
  const featuredProductsStructuredData = useMemo(() => {
    if (!featuredProducts || (featuredProducts as any[]).length === 0) return null;
    
    const products = (featuredProducts as any[]).slice(0, 12);
    
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Featured Products - Gold Standard",
      "description": "Handpicked selection of premium drinks and spirits available at Gold Standard",
      "numberOfItems": products.length,
      "itemListElement": products.map((product, index) => {
        // Safely extract category name - category may be an object or a string
        const categoryName = typeof product.category === 'object'
          ? (product.category?.name || 'Drinks')
          : (product.category || 'Drinks');

        // Build clean image array - filter out null/undefined
        const images = product.images && product.images.length > 0
          ? product.images.filter(Boolean)
          : (product.image ? [product.image] : []);

        const productUrl = `${siteUrl}/product/${productSlug(product)}`;
        const productSchema: any = {
          "@type": "Product",
          "@id": productUrl,
          "name": product.name,
          "url": productUrl,
          "description": product.description
            ? product.description
            : `${product.name} - Premium ${categoryName} available at Gold Standard Kenya. Fast delivery in Nairobi and across Kenya.`,
          ...(images.length > 0 && { "image": images }),
          "brand": {
            "@type": "Brand",
            "name": product.brand || "Gold Standard"
          },
          "category": categoryName,
          "sku": product.id?.toString() || "",
          "offers": {
            "@type": "Offer",
            "price": (product.price ?? 0).toString(),
            "priceCurrency": "KES",
            "availability": (product.stock ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            "url": productUrl,
            "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            "seller": {
              "@type": "Organization",
              "name": "Gold Standard"
            }
          }
        };

        // Add aggregateRating only if rating exists
        if (product.rating) {
          productSchema.aggregateRating = {
            "@type": "AggregateRating",
            "ratingValue": product.rating,
            "reviewCount": product.reviews?.length || product.reviewCount || 1,
            "bestRating": "5",
            "worstRating": "1"
          };
        }

        return {
          "@type": "ListItem",
          "position": index + 1,
          "item": productSchema
        };
      })
    };
  }, [featuredProducts, siteUrl]);

  // Home page FAQs - single source of truth for both the visible FAQ section
  // and the FAQPage JSON-LD (Google requires the schema to match on-page content)
  const homeFaqs = useMemo(() => [
    {
      question: "Where is Gold Standard Cars located?",
      answer: "Our showroom is located on Ngong Road, Nairobi. You are welcome to visit us Monday to Saturday to view our full inventory of new and pre-owned vehicles. You can also browse our collection online and contact our team to arrange a viewing."
    },
    {
      question: "What types of vehicles do you sell?",
      answer: "Gold Standard Cars offers a carefully curated selection of new and pre-owned vehicles including sedans, SUVs, crossovers, trucks, and luxury cars. We source vehicles from trusted suppliers and all cars undergo a thorough inspection before being listed for sale."
    },
    {
      question: "Are your vehicles inspected before sale?",
      answer: "Yes. Every vehicle in our inventory goes through a comprehensive multi-point inspection by our certified technicians before it is listed for sale. We also provide full service history records where available so you can buy with confidence."
    },
    {
      question: "Do you help with vehicle registration and transfer?",
      answer: "Yes. Our team handles all the paperwork including NTSA logbook transfer, valuation, and registration on your behalf. We make the ownership transfer process as smooth and hassle-free as possible so you can drive away without the stress."
    },
    {
      question: "How do I book a test drive?",
      answer: "You can book a test drive by calling us on 0725 069988 or 0727 309518, sending us a WhatsApp message, or filling in the contact form on our website. We will schedule a convenient time for you to visit our showroom on Ngong Road, Nairobi."
    },
    {
      question: "Do you sell vehicles outside Nairobi?",
      answer: "Yes. While our showroom is in Nairobi, we serve clients from across Kenya including Mombasa, Kisumu, Nakuru, and Eldoret. We can arrange nationwide delivery and handle all the paperwork remotely — just get in touch with our team."
    }
  ], []);

  // FAQ structured data derived from the visible FAQs
  const faqStructuredData = useMemo(() => {
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": homeFaqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    };
  }, [homeFaqs]);

  // Optimized loading state - only show if critical data is loading
  if (categoriesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <LoadingWave size="xl" className="mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-wine mb-4">Loading...</h1>
          <p>Please wait…</p>
        </div>
      </div>
    );
  }

  // Check for network errors
  const hasNetworkError = !isOnline || 
    isNetworkError(productsError) || 
    isNetworkError(featuredError) || 
    isNetworkError(categoriesError);

  // Show network error state
  if (hasNetworkError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <LoadingNetworkError size="xl" className="mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-wine mb-4">Connection Error</h1>
          <p className="text-muted-foreground mb-4">Unable to connect to our servers</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Custom cursor glow */}
      <div
        className="pointer-events-none fixed z-[9999] transition-opacity duration-300"
        style={{ opacity: cursorVisible ? 1 : 0 }}
      >
        {/* Outer soft glow */}
        <div
          className="absolute rounded-full blur-2xl"
          style={{
            width: 180,
            height: 180,
            background: 'radial-gradient(circle, rgba(255,220,80,0.45) 0%, rgba(220,50,50,0.25) 60%, transparent 100%)',
            transform: `translate(${cursor.x - 90}px, ${cursor.y - 90}px)`,
            transition: 'transform 0.15s ease-out',
          }}
        />
        {/* Inner bright dot */}
        <div
          className="absolute rounded-full"
          style={{
            width: 10,
            height: 10,
            background: 'radial-gradient(circle, #fff 0%, #ffd700 60%)',
            boxShadow: '0 0 8px 3px rgba(255,215,0,0.8)',
            transform: `translate(${cursor.x - 5}px, ${cursor.y - 5}px)`,
            transition: 'transform 0.05s linear',
          }}
        />
      </div>
      {/* SEO Meta Tags */}
      <Helmet>
        <title>Car Dealership Nairobi | Buy New & Used Cars in Kenya - Gold Standard Cars</title>
        <meta name="description" content="Gold Standard Cars — Nairobi's premier car dealership. Browse new and pre-owned vehicles including SUVs, sedans, luxury cars & pickups. Visit our showroom on Ngong Road or call 0725 069988." />
        <meta name="keywords" content="car dealership Nairobi, used cars Kenya, buy car Nairobi, second hand cars Nairobi, cars for sale Kenya, SUV for sale Nairobi, luxury cars Kenya, car dealer Ngong Road, Mercedes Benz Kenya, Nissan dealer Nairobi, Porsche Kenya, pre-owned cars Kenya, new cars Nairobi, NTSA transfer Kenya, car showroom Nairobi, affordable cars Kenya, buy used car Nairobi, vehicle for sale Kenya, car sale Kenya, best car dealer Nairobi" />
        <meta name="author" content="Gold Standard Cars" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="googlebot" content="index, follow" />
        <meta name="language" content="English" />
        <meta name="geo.region" content="KE-110" />
        <meta name="geo.placename" content="Nairobi, Kenya" />
        <meta name="geo.position" content="-1.2921;36.8219" />
        <meta name="ICBM" content="-1.2921, 36.8219" />
        <link rel="canonical" href={canonicalUrl} />
        <link rel="alternate" hrefLang="en-ke" href={canonicalUrl} />
        <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

        {/* LCP Optimization */}
        <link rel="preload" href="/slider/5-mobile.webp" as="image" type="image/webp" media="(max-width: 640px)" fetchpriority="high" />
        <link rel="preload" href="/slider/5-desktop.webp" as="image" type="image/webp" media="(min-width: 641px)" fetchpriority="high" />

        {/* Open Graph */}
        <meta property="og:title" content="Car Dealership Nairobi | Buy New & Used Cars - Gold Standard Cars" />
        <meta property="og:description" content="Browse new and pre-owned vehicles at Gold Standard Cars, Nairobi's trusted car dealership. SUVs, sedans, luxury cars & pickups. NTSA transfer assistance. Visit Ngong Road or call us today." />
        <meta property="og:image" content={`${siteUrl}/logo.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Gold Standard Cars — Premium Car Dealership Nairobi Kenya" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta property="og:locale" content="en_KE" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Car Dealership Nairobi | Gold Standard Cars" />
        <meta name="twitter:description" content="New and pre-owned vehicles in Nairobi. SUVs, sedans, luxury cars & pickups. NTSA transfer help. Visit our showroom on Ngong Road." />
        <meta name="twitter:image" content={`${siteUrl}/logo.png`} />
        <meta name="twitter:image:alt" content="Gold Standard Cars — Premium Car Dealership Nairobi" />
        
        {/* Structured Data - WebSite */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
        
        {/* Structured Data - Organization */}
        <script type="application/ld+json">
          {JSON.stringify(organizationData)}
        </script>

        {/* Structured Data - Local Business */}
        <script type="application/ld+json">
          {JSON.stringify(localBusinessData)}
        </script>
        
        {/* Structured Data - Featured Products ItemList */}
        {featuredProductsStructuredData && (
          <script type="application/ld+json">
            {JSON.stringify(featuredProductsStructuredData)}
          </script>
        )}
        
        {/* Structured Data - FAQ */}
        <script type="application/ld+json">
          {JSON.stringify(faqStructuredData)}
        </script>
      </Helmet>

      
      {/* Navigation */}
      <Navigation />

      {/* Hero Section - hero image + category picker */}
      <section
        className="relative w-full"
        aria-label="Hero Banner"
        itemScope itemType="https://schema.org/WebPageElement"
        style={{
          backgroundImage: "url('/bg-waves.webp')",
          backgroundSize: "400px 400px",
          backgroundRepeat: "repeat",
          backgroundPosition: "top left",
          backgroundColor: "#f8f8f8"
        }}
      >
        {/* Background opacity overlay */}
        <div className="absolute inset-0 bg-white/80 pointer-events-none" aria-hidden="true" />
        <div className="w-full pt-0 pb-1 sm:pb-2">
          {/* Full-width hero slider */}
          <div className="flex flex-col gap-2 sm:gap-3">
            <div
              className="relative w-full overflow-hidden bg-gray-100 aspect-[16/9] sm:aspect-[16/7] lg:aspect-auto lg:h-[680px] group"
              onTouchStart={e => setTouchStartX(e.touches[0].clientX)}
              onTouchEnd={e => {
                if (touchStartX === null || !sliders || sliders.length <= 1) return;
                const delta = touchStartX - e.changedTouches[0].clientX;
                if (Math.abs(delta) > 40) {
                  setActiveSlide(i => delta > 0 ? (i + 1) % sliders.length : (i - 1 + sliders.length) % sliders.length);
                }
                setTouchStartX(null);
              }}
            >
              {sliders && sliders.length > 0 ? (
                <>
                  {/* Sliding track */}
                  <div
                    className="flex h-full transition-transform duration-700 ease-in-out"
                    style={{ width: `${sliders.length * 100}%`, transform: `translateX(-${(activeSlide * 100) / sliders.length}%)` }}
                  >
                    {sliders.map((slide, index) => (
                      <div key={slide.id} style={{ width: `${100 / sliders.length}%` }} className="h-full shrink-0">
                        <img
                          src={slide.imageUrl}
                          alt={slide.title || 'Gold Standard slider'}
                          className="w-full h-full object-cover"
                          loading={index === 0 ? 'eager' : 'lazy'}
                          decoding="async"
                          itemProp="image"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Dot indicators — larger tap targets on mobile */}
                  {sliders.length > 1 && (
                    <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
                      {sliders.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveSlide(i)}
                          className={`rounded-full transition-all duration-300 ${
                            i === activeSlide
                              ? 'bg-white w-6 h-2.5 sm:w-5 sm:h-2'
                              : 'bg-white/50 hover:bg-white/75 w-2.5 h-2.5 sm:w-2 sm:h-2'
                          }`}
                          aria-label={`Slide ${i + 1}`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Prev / Next arrows — hidden on mobile, shown sm+ */}
                  {sliders.length > 1 && (
                    <>
                      <button
                        onClick={() => setActiveSlide(i => (i - 1 + sliders.length) % sliders.length)}
                        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-black/30 hover:bg-black/50 text-white rounded-full w-10 h-10 items-center justify-center transition-colors text-xl font-light"
                        aria-label="Previous slide"
                      >‹</button>
                      <button
                        onClick={() => setActiveSlide(i => (i + 1) % sliders.length)}
                        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-black/30 hover:bg-black/50 text-white rounded-full w-10 h-10 items-center justify-center transition-colors text-xl font-light"
                        aria-label="Next slide"
                      >›</button>
                    </>
                  )}

                  {/* Mobile swipe hint — shown only on first visit, fades out */}
                  {sliders.length > 1 && (
                    <div className="sm:hidden absolute bottom-10 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                      <span className="text-[10px] text-white/60 tracking-widest uppercase">swipe</span>
                    </div>
                  )}

                  {/* Slogan overlay — bottom on mobile, left-center on desktop */}
                  <div className="absolute left-0 right-0 sm:right-auto top-0 bottom-0 z-10 flex items-end sm:items-center pointer-events-none">
                    {/* Gradient: bottom-up on mobile, left-right on desktop */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent sm:hidden" />
                    <div className="absolute inset-0 w-full hidden sm:block bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
                    <div className="relative px-5 sm:px-8 md:px-12 pb-6 sm:pb-0">
                      <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-white/50 mb-2 sm:mb-3">
                        Gold Standard Cars
                      </p>
                      <h2 className="font-playfair text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.05] tracking-tight drop-shadow-lg max-w-xs sm:max-w-sm md:max-w-md">
                        Redefining<br />the Luxury<br />Drive.
                      </h2>
                      <div className="mt-3 sm:mt-5 w-10 sm:w-14 h-0.5 bg-white/40 rounded-full" />
                    </div>
                  </div>
                </>
              ) : (
                <img
                  src="/slider/hero-dealership-new.png"
                  alt="Gold Standard Cars dealership - new and used vehicles"
                  className="w-full h-full object-cover"
                  loading="eager"
                  decoding="async"
                  itemProp="image"
                />
              )}
            </div>

            {/* Category brands row - below the slider */}
            {heroCategories.length > 0 && (
              <div aria-label="Shop by Category" className="container mx-auto px-3 sm:px-4">
                <div className="overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
                  <div className="category-marquee flex w-max">
                    {[0, 1].map((copy) =>
                      (categories as any[]).map((category: any) => (
                        <Link
                          key={`${copy}-${category.id}`}
                          to={`/category/${category.name.toLowerCase()}`}
                          className="group shrink-0 w-[5rem] sm:w-[6.5rem] pr-4 sm:pr-6"
                          aria-hidden={copy === 1 ? true : undefined}
                          tabIndex={copy === 1 ? -1 : undefined}
                        >
                          <div className="flex flex-col items-center rounded-xl border-2 border-gray-200 bg-card hover:border-gray-900 hover:shadow-lg hover:-translate-y-1 hover:scale-105 transition-all duration-300 overflow-hidden">
                            <img
                              src={getCategoryIcon(category)}
                              alt={category.name}
                              className="w-full h-12 sm:h-14 object-cover"
                              loading="lazy"
                              decoding="async"
                            />
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>


            {/* New Arrivals Section */}
      <section
        id="new-arrivals"
        data-section="new-arrivals"
        className="pt-0 pb-6 sm:pb-8 md:pb-10 bg-background"
        aria-label="New Arrivals"
      >
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
            <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              New Arrivals
              <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-0 leading-none rounded-full tracking-wide shadow-sm shadow-emerald-300/50" style={{paddingTop:'2px',paddingBottom:'2px'}}>
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                </span>
                Just In
              </span>
            </h2>
          </div>

          {newArrivalsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-muted rounded-xl aspect-[16/10] mb-2" />
                  <div className="space-y-1.5 px-0.5">
                    <div className="h-3.5 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                    <div className="h-4 bg-muted rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (newArrivals as any[])?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
              {(newArrivals as any[]).map((product) => (
                <VehicleCard key={product.id} product={product} onAddToCart={addToCart} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">✨</div>
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">No new arrivals yet</h3>
              <p className="text-sm text-muted-foreground">Check back soon — new vehicles are added regularly.</p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Products Section - Enhanced SEO */}
      <section
        id="featured-products"
        data-section="featured-products"
        className="pt-2 pb-6 sm:pb-8 md:pb-10 bg-gradient-to-b from-wine/5 via-background to-background"
        aria-label="Featured Products"
      >
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5 sm:mb-6 md:mb-8">
            <div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                {isBrandSearch ? `${brandName} Vehicles` : searchQuery ? `Results for "${searchQuery}"` : 'Featured Vehicles'}
              </h2>
              {(isBrandSearch || searchQuery) && (
                <p className="text-sm text-muted-foreground mt-1">
                  {isBrandSearch ? `All products from ${brandName}` : 'Products matching your search'}
                </p>
              )}
            </div>
            <Link to="/featured" className="shrink-0">
              <Button size="sm" variant="outline" className="border-wine text-wine hover:bg-wine hover:text-white transition-colors text-xs sm:text-sm touch-manipulation">
                <span className="hidden sm:inline">View All Featured</span>
                <span className="sm:hidden">View All</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {featuredLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
              {[...Array(12)].map((_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="bg-muted rounded-xl aspect-[16/10] mb-2"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                    <div className="h-4 bg-muted rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : featuredError ? (
            <div className="text-center py-8 sm:py-12">
              <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">⚠️</div>
              <h3 className="text-lg sm:text-xl font-semibold text-muted-foreground mb-2 sm:mb-3">Unable to load featured products</h3>
              <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6">
                There was an error loading our featured products. Please try again later.
              </p>
              <Button 
                variant="outline" 
                onClick={() => window.location.reload()}
                className="text-xs sm:text-sm touch-manipulation"
              >
                Try Again
              </Button>
            </div>
          ) : displayProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
              {displayProducts.map((product) => (
                <VehicleCard key={product.id} product={product} onAddToCart={addToCart} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">⭐</div>
              <h3 className="text-lg sm:text-xl font-semibold text-muted-foreground mb-2 sm:mb-3">
                {isBrandSearch ? `No products found for ${brandName}` : searchQuery ? "No products found matching your search." : "No featured products available"}
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6">
                {isBrandSearch 
                  ? `We don't have any products from ${brandName} at the moment.`
                  : searchQuery 
                    ? "Try searching with different keywords or browse our categories."
                    : "Check back soon for our premium selection!"}
              </p>
              {searchQuery && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery("");
                    navigate('/');
                  }}
                  className="text-xs sm:text-sm touch-manipulation"
                >
                  Clear Search
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Top Models Section */}
      <section className="py-6 sm:py-8 md:py-12 bg-gray-950" aria-label="Top Models" style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 800px' }}>
        <div className="container mx-auto px-3 sm:px-4">
          <div className="text-center mb-6 sm:mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-yellow-500 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 rounded-full mb-3">
              ✦ FEATURED MAKES
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight">
              Top Models
            </h2>
            <p className="text-sm text-gray-400 mt-2 max-w-md mx-auto">
              Browse our selection of the world's most sought-after vehicle brands
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            {[
              {
                title: "Mercedes-Benz",
                description: "Luxury sedans, SUVs & coupes",
                image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
                link: "/vehicles?category=Mercedes+Benz",
                accent: "from-black/70 via-black/20 to-transparent"
              },
              {
                title: "Porsche",
                description: "Sports cars, SUVs & performance",
                image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
                link: "/vehicles?category=Porsche",
                accent: "from-black/70 via-black/20 to-transparent"
              },
              {
                title: "Nissan",
                description: "Reliable sedans, SUVs & pickups",
                image: "https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&w=800&q=80",
                link: "/vehicles?category=Nissan",
                accent: "from-black/70 via-black/20 to-transparent"
              }
            ].map((section, index) => (
              <Link key={index} to={section.link} className="group block">
                <div className="relative overflow-hidden rounded-2xl h-52 sm:h-60 md:h-72 cursor-pointer bg-gray-800">
                  <img
                    src={section.image}
                    alt={section.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${section.accent}`} />
                  <div className="absolute inset-0 flex flex-col justify-end p-5">
                    <h3 className="font-playfair text-white font-bold text-lg sm:text-xl mb-1">{section.title}</h3>
                    <p className="text-white/70 text-sm mb-3">{section.description}</p>
                    <span className="inline-flex items-center gap-1.5 text-white text-xs font-semibold bg-white/20 backdrop-blur-sm border border-white/30 px-3 py-1.5 rounded-full w-fit group-hover:bg-yellow-500/80 group-hover:border-yellow-500/50 transition-colors">
                      Browse <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* FAQ Section - visible content matching FAQPage JSON-LD */}
      <section className="py-8 sm:py-10 md:py-14 bg-gradient-to-b from-wine/5 via-background to-background" aria-label="Frequently Asked Questions" style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 700px' }}>
        <div className="container mx-auto px-3 sm:px-4 max-w-3xl">
          <div className="text-center mb-6 sm:mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-wine bg-wine/10 border border-wine/20 px-3 py-1 rounded-full mb-3">
              💬 FAQ
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              Your Questions, Answered
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Everything you need to know about buying a vehicle from Gold Standard Cars in Kenya
            </p>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {homeFaqs.map((faq, index) => (
              <AccordionItem key={index} value={`faq-${index}`}>
                <AccordionTrigger className="text-left text-sm sm:text-base font-semibold">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Blog Section */}
      {(blogPosts as BlogPost[])?.length > 0 && (
        <section className="py-5 sm:py-6 bg-gray-950" aria-label="From The Journal">
          <div className="container mx-auto px-3 sm:px-4">
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-yellow-500 text-xs font-bold tracking-widest uppercase mb-1">Gold Standard Cars</p>
                <h2 className="font-playfair text-xl sm:text-2xl md:text-3xl font-bold text-white">
                  The Driver's Journal
                </h2>
              </div>
              <Link
                to="/blog"
                className="flex items-center gap-1.5 text-yellow-400 hover:text-yellow-300 text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                View All
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

            {/* Cards */}
            <div className="flex flex-col sm:grid sm:grid-cols-3 gap-2 sm:gap-3">
              {(blogPosts as BlogPost[]).slice(0, 3).map((post: BlogPost) => (
                <article key={post.id} className="group rounded-xl overflow-hidden border border-white/10 bg-gray-900 hover:border-yellow-500/30 transition-all">
                  <Link to={`/blog/${post.slug || post.id}`} className="flex flex-row sm:flex-col h-full touch-manipulation">
                    {/* Image */}
                    <div className="w-20 h-full sm:w-full sm:h-auto sm:aspect-[16/7] flex-shrink-0 overflow-hidden bg-gray-800">
                      {post.featuredImage ? (
                        <img
                          src={post.featuredImage}
                          alt={post.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                          <svg className="w-6 h-6 text-yellow-500/20" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
                          </svg>
                        </div>
                      )}
                    </div>
                    {/* Content */}
                    <div className="flex flex-col flex-1 p-2.5 sm:p-3 min-w-0">
                      <h3 className="font-playfair text-xs sm:text-sm font-bold text-white leading-snug mb-1 line-clamp-2 group-hover:text-yellow-400 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-gray-500 text-[11px] leading-relaxed line-clamp-2 flex-1 mb-1.5 hidden sm:block">
                        {stripHtml(post.excerpt || post.content || '').slice(0, 80)}
                      </p>
                      <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                        <span className="text-gray-600 text-[10px]">{post.author || 'Gold Standard'}</span>
                        <span className="text-gray-700 text-[10px]">
                          {new Date(post.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer CTA */}
      <section className="relative overflow-hidden py-8 sm:py-10 bg-gray-950" aria-label="Call to Action">
        {/* Decorative background blobs */}
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-wine/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-gold/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative container mx-auto px-3 sm:px-4 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 tracking-tight">
            Ready to Find Your Vehicle?
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-gray-400 mb-7 sm:mb-8 max-w-xl mx-auto leading-relaxed">
            Visit our showroom in Nairobi or reach out to our team. We're here to help you find the perfect vehicle at the right price.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <a href="tel:+254725069988">
              <Button size="lg" className="bg-yellow-500 hover:bg-yellow-400 text-black font-semibold shadow-lg shadow-yellow-500/25 text-sm sm:text-base px-6 sm:px-8 w-full sm:w-auto">
                <Phone className="mr-2 h-4 w-4" />
                Call: 0725 069988
              </Button>
            </a>
            <Link to="/vehicles">
              <Button size="lg" className="bg-white hover:bg-gray-100 text-black font-semibold text-sm sm:text-base px-6 sm:px-8 w-full sm:w-auto">
                Browse Vehicles
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
});

Home.displayName = 'Home';

export default Home;