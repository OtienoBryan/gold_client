import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import { 
  ArrowLeft,
  ShoppingCart,
  Star,
  Heart,
  Share2,
  Minus,
  Plus,
  CheckCircle,
  AlertCircle,
  MessageCircle,
  Copy,
  ChevronLeft,
  ChevronRight,
  Car,
  CalendarDays,
  Fuel,
  Settings2,
  Gauge,
  Navigation as NavIcon,
  Shield,
  MapPin
} from "lucide-react";
import type { Product } from "@/services/api";
import { apiService } from "@/services/api";
import { useProduct, useProductsByCategory, useProductReviews } from "@/hooks/useApi";
import { LoadingWine, LoadingWave } from "@/components/ui/lottie-loader";
import { ProductPageSkeleton } from "@/components/ui/loading-skeleton";
import { formatPrice } from "@/data/products";
import { slugToProductId, productSlug } from "@/lib/utils";

const StarRatingInput = ({ value, onChange }: { value: number; onChange: (rating: number) => void }) => {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`Rate ${star} out of 5`}
          className="p-0.5"
        >
          <Star
            className={`h-6 w-6 transition-colors ${
              star <= value ? "text-gold fill-gold" : "text-muted-foreground"
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const Product = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedSku, setSelectedSku] = useState<string | null>(null);
  const { addToCart } = useCart();

  // Enquiry modal
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);

  // Extract the numeric ID from the slug (e.g. "johnnie-walker-42" → 42)
  const productId = slug ? slugToProductId(slug) : 0;
  const { data: product, loading: productLoading, error: productError } = useProduct(productId);
  
  // Only fetch related products after main product loads and has categoryId
  const shouldFetchRelated = !productLoading && product?.categoryId && product.categoryId > 0;
  const { data: relatedProducts = [] } = useProductsByCategory(product?.categoryId || 0, shouldFetchRelated);

  const { data: reviewsData } = useProductReviews(product?.id || 0, !!product);
  const reviews = reviewsData || [];

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    customerName: "",
    customerEmail: "",
    rating: 0,
    title: "",
    comment: "",
    website: "", // honeypot - must stay empty
  });

  const handleReviewInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setReviewForm(prev => ({ ...prev, [name]: value }));
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    if (!reviewForm.customerName.trim() || !reviewForm.comment.trim() || reviewForm.rating < 1) {
      toast({
        title: "Please complete the form",
        description: "A name, star rating, and review comment are required.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmittingReview(true);
    try {
      await apiService.createProductReview(product.id, reviewForm);
      toast({
        title: "Thanks for your review!",
        description: "It's been submitted and is pending approval.",
      });
      setReviewForm({ customerName: "", customerEmail: "", rating: 0, title: "", comment: "", website: "" });
      setShowReviewForm(false);
      setReviewSubmitted(true);
    } catch (error) {
      toast({
        title: "Couldn't submit review",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Memoize filtered related products to avoid recalculation
  const filteredRelatedProducts = useMemo(() => {
    if (!relatedProducts || relatedProducts.length === 0) return [];
    return relatedProducts.filter(p => p.id !== productId);
  }, [relatedProducts, productId]);

  // Memoized helper function to get best discount percentage from SKUs only
  const getBestDiscountFromSKU = useCallback((product: any) => {
    if (!product?.skus || product.skus.length === 0) return 0;
    
    let maxDiscount = 0;
    for (const sku of product.skus) {
      if (sku.originalPrice && sku.originalPrice > sku.price) {
        const discount = ((sku.originalPrice - sku.price) / sku.originalPrice) * 100;
        if (discount > maxDiscount) {
          maxDiscount = discount;
        }
      }
    }
    return maxDiscount;
  }, []);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    
    // If product has SKUs, require SKU selection
    if (product.skus && product.skus.length > 0 && !selectedSku) {
      toast({
        title: "Please select a SKU",
        description: "Please select a SKU before adding to cart.",
        variant: "destructive"
      });
      return;
    }
    
    setIsLoading(true);
    // Add the product to cart with the selected quantity and SKU
    for (let i = 0; i < quantity; i++) {
      addToCart(product, selectedSku);
    }
    setTimeout(() => {
      setIsLoading(false);
      const skuText = selectedSku ? ` (${selectedSku})` : '';
      toast({
        title: "Added to cart",
        description: `${product.name}${skuText} (${quantity}x) has been added to your cart.`,
      });
    }, 500);
  };

  // Set default SKU when product loads
  useEffect(() => {
    if (product?.skus && product.skus.length > 0 && !selectedSku) {
      setSelectedSku(product.skus[0].code);
    }
  }, [product, selectedSku]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (!lightboxOpen || !product) return;
    const images = product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : []);
    const total = images.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') setSelectedImage(i => (i - 1 + total) % total);
      if (e.key === 'ArrowRight') setSelectedImage(i => (i + 1) % total);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, product]);

  // Prefetch product images for faster switching
  useEffect(() => {
    if (product?.images && product.images.length > 1) {
      product.images.forEach((imageUrl) => {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.as = 'image';
        link.href = imageUrl;
        document.head.appendChild(link);
      });
    }
  }, [product?.images]);

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= (product?.stock || 0)) {
      setQuantity(newQuantity);
    }
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;
    
    const selectedSkuData = product.skus && selectedSku 
      ? product.skus.find(sku => sku.code === selectedSku)
      : null;
    
    const price = selectedSkuData?.price || product.price;
    const skuText = selectedSkuData ? ` (${selectedSkuData.code})` : '';
    
    const message = `Hello! I would like to inquire about *${product.name}*${skuText}\nPrice: KES ${formatPrice(price)}\n\nVehicle Link: ${window.location.href}`;
    
    const whatsappNumber = '254725069988';
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
  };


  const selectedSkuData = useMemo(() => {
    if (!product?.skus || product.skus.length === 0 || !selectedSku) return null;
    return product.skus.find((sku: any) => sku.code === selectedSku) || null;
  }, [product?.skus, selectedSku]);

  const displayPrice = selectedSkuData?.price ?? product?.price ?? 0;
  const displayOriginalPrice = selectedSkuData?.originalPrice ?? product?.originalPrice;
  const hasDiscount = !!displayOriginalPrice && displayOriginalPrice > displayPrice;

  const discountPercentage = useMemo(() => {
    if (!hasDiscount || !displayOriginalPrice || displayOriginalPrice <= 0) return 0;
    return Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100);
  }, [hasDiscount, displayOriginalPrice, displayPrice]);

  // Memoize enhanced structured data for SEO - MUST be before early returns to follow Rules of Hooks
  const structuredData = useMemo(() => {
    if (!product) return null;
    
    const baseUrl = window.location.origin;
    const productUrl = `${baseUrl}/product/${productSlug(product)}`;
    
    // Build product schema
    // Safely extract category name - may be an object or string
    const categoryName = typeof product.category === 'object'
      ? (product.category?.name || 'Drinks')
      : (product.category || 'Drinks');

    // Build clean image array - filter out null/undefined
    const productImages = product.images && product.images.length > 0
      ? product.images.filter(Boolean)
      : (product.image ? [product.image] : []);

    const productSchema: any = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": productUrl,
    "name": product.name,
      "description": product.description
        ? product.description
        : `${product.name}${product.brand ? ` by ${product.brand}` : ''}${product.origin ? ` from ${product.origin}` : ''} - Premium ${categoryName} available at Gold Standard Kenya.${product.alcoholContent ? ` Alcohol content: ${product.alcoholContent}% ABV.` : ''}${product.volume ? ` Volume: ${product.volume}.` : ''} Fast 30-minute delivery in Nairobi and across Kenya.`,
      ...(productImages.length > 0 && { "image": productImages }),
    "brand": {
      "@type": "Brand",
        "name": product.brand || "Gold Standard"
    },
      "category": categoryName,
      "sku": product.id?.toString() || "",
      "mpn": product.id?.toString() || "",
      "url": productUrl,
      "manufacturer": product.brand ? {
        "@type": "Organization",
        "name": product.brand
      } : undefined,
    "offers": {
      "@type": "Offer",
      "price": (product.price ?? 0).toString(),
      "priceCurrency": "KES",
      "availability": (product.stock ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        "url": productUrl,
        "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      "seller": {
        "@type": "Organization",
          "name": "Gold Standard",
          "url": baseUrl
    },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": {
            "@type": "MonetaryAmount",
            "value": "0",
            "currency": "KES"
          },
          "shippingDestination": {
            "@type": "DefinedRegion",
            "addressCountry": "KE"
          },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "businessDays": {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
            },
            "cutoffTime": "23:00",
            "handlingTime": {
              "@type": "QuantitativeValue",
              "minValue": 0,
              "maxValue": 1,
              "unitCode": "DAY"
            },
            "transitTime": {
              "@type": "QuantitativeValue",
              "minValue": 0,
              "maxValue": 1,
              "unitCode": "DAY"
            }
          }
        }
      }
    };

    // Add aggregateRating only if rating exists
    if (product.rating) {
      productSchema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": product.rating,
        "reviewCount": product.reviewCount || 1,
        "bestRating": "5",
        "worstRating": "1"
      };
    }

    // Add individual reviews if any approved reviews exist
    if (reviews && reviews.length > 0) {
      productSchema.review = reviews.slice(0, 20).map((review) => ({
        "@type": "Review",
        "author": { "@type": "Person", "name": review.customerName },
        "datePublished": review.createdAt,
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": review.rating,
          "bestRating": "5",
          "worstRating": "1"
        },
        ...(review.title && { "name": review.title }),
        "reviewBody": review.comment
      }));
    }

    // Add additional properties
    const additionalProperties = [];
    if (product.alcoholContent) {
      additionalProperties.push({
        "@type": "PropertyValue",
        "name": "Alcohol Content",
        "value": product.alcoholContent
      });
    }
    if (product.volume) {
      additionalProperties.push({
        "@type": "PropertyValue",
        "name": "Volume",
        "value": product.volume
      });
    }
    if (product.origin) {
      additionalProperties.push({
        "@type": "PropertyValue",
        "name": "Origin",
        "value": product.origin
      });
    }
    if (product.stock !== undefined) {
      additionalProperties.push({
        "@type": "PropertyValue",
        "name": "Stock",
        "value": product.stock > 0 ? "In Stock" : "Out of Stock"
      });
    }

    if (additionalProperties.length > 0) {
      productSchema.additionalProperty = additionalProperties;
    }

    // Add SKU offers if available
    if (product.skus && product.skus.length > 0) {
      productSchema.hasVariant = product.skus.map((sku: any) => ({
        "@type": "ProductModel",
        "name": `${product.name} - ${sku.code}`,
        "sku": sku.code,
        "offers": {
          "@type": "Offer",
          "price": sku.price,
          "priceCurrency": "KES",
          "availability": "https://schema.org/InStock",
          "url": productUrl,
          "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          "seller": {
            "@type": "Organization",
            "name": "Gold Standard"
          }
        }
      }));
    }

    return productSchema;
  }, [product, reviews]);

  // Breadcrumb structured data
  const breadcrumbStructuredData = useMemo(() => {
    if (!product) return null;
    
    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": window.location.origin
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": product.category?.name || "Products",
          "item": `${window.location.origin}/category/${product.category?.name?.toLowerCase() || 'products'}`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": product.name,
          "item": `${window.location.origin}/product/${productSlug(product)}`
      }
    ]
  };
  }, [product]);

  // FAQ structured data for SEO
  const faqStructuredData = useMemo(() => {
    if (!product) return null;
    
    const faqs = [
      {
        "@type": "Question",
        "name": `What is the price of ${product.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `The price of ${product.name} by ${product.brand} is KES ${formatPrice(product.price)}${product.volume ? ` for ${product.volume}` : ''}. ${product.originalPrice && product.originalPrice > product.price ? `Original price was KES ${formatPrice(product.originalPrice)}.` : ''}`
        }
      },
      {
        "@type": "Question",
        "name": `Is ${product.name} available for delivery in Kenya?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Yes, ${product.name} is available for delivery across Kenya. We offer fast 30-minute delivery in Nairobi and delivery to other cities in Kenya. ${product.stock > 0 ? 'The product is currently in stock.' : 'Please check availability before ordering.'}`
        }
      },
      {
        "@type": "Question",
        "name": `What is the alcohol content of ${product.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": product.alcoholContent 
            ? `${product.name} has an alcohol content of ${product.alcoholContent}% ABV.`
            : `Alcohol content information is not available for ${product.name}. Please contact us for more details.`
        }
      }
    ];

    if (product.origin) {
      faqs.push({
        "@type": "Question",
        "name": `Where is ${product.name} from?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `${product.name} by ${product.brand} is from ${product.origin}.`
        }
      });
    }

    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs
    };
  }, [product]);

  // Show skeleton immediately while loading - better perceived performance
  if (productLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <ProductPageSkeleton />
        <Footer />
      </div>
    );
  }

  // Handle error state
  if (productError || !product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-wine mb-3 sm:mb-4">Product Not Found</h1>
          <p className="text-muted-foreground mb-3 sm:mb-4 text-sm sm:text-base">
            {productError || "The product you're looking for doesn't exist."}
          </p>
          <Link to="/">
            <Button className="text-xs sm:text-sm touch-manipulation">Return to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Meta Tags - Enhanced */}
      <Helmet>
        <title>{`${product.name}${product.brand ? ` — ${product.brand}` : ''} | For Sale in Nairobi${product.price ? ` | KES ${formatPrice(product.price)}` : ''} | Gold Standard Cars`}</title>
        <meta name="description" content={`${product.name}${product.brand ? ` by ${product.brand}` : ''} for sale at Gold Standard Cars Nairobi. ${product.description || `Premium ${product.category?.name || 'vehicle'} available in Kenya.`} Contact us on 0725 069988 to book a viewing or test drive.`} />
        <meta name="keywords" content={`${product.name}, ${product.brand || ''}, ${product.category?.name || ''}, buy ${product.name} Kenya, ${product.name} for sale Nairobi, ${product.brand || ''} dealer Kenya, ${product.category?.name || ''} for sale Kenya, used cars Nairobi, car dealer Kenya, Gold Standard Cars`} />
        <meta name="author" content="Gold Standard Cars" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="googlebot" content="index, follow" />
        <meta name="language" content="English" />
        <meta name="geo.region" content="KE" />
        <meta name="geo.placename" content="Nairobi" />
        <meta name="geo.position" content="-1.2921;36.8219" />
        <link rel="canonical" href={`${window.location.origin}/product/${productSlug(product)}`} />
        
        {product.images?.[0] && (
          <link rel="preload" href={product.images[0]} as="image" fetchpriority="high" />
        )}
        
        {/* Open Graph Tags - Enhanced */}
        <meta property="og:title" content={`${product.name}${product.brand ? ` — ${product.brand}` : ''} | Gold Standard Cars Nairobi`} />
        <meta property="og:description" content={`${product.name}${product.brand ? ` by ${product.brand}` : ''} for sale at Gold Standard Cars. ${product.description || `Premium ${product.category?.name || 'vehicle'} in Nairobi, Kenya.`}`} />
        <meta property="og:image" content={product.images?.[0] || product.image} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={`${product.name}${product.brand ? ` by ${product.brand}` : ''} — Gold Standard Cars Nairobi`} />
        <meta property="og:url" content={`${window.location.origin}/product/${productSlug(product)}`} />
        <meta property="og:type" content="product" />
        <meta property="og:site_name" content="Gold Standard Cars" />
        <meta property="og:locale" content="en_KE" />
        <meta property="product:price:amount" content={product.price?.toString() || "0"} />
        <meta property="product:price:currency" content="KES" />
        <meta property="product:availability" content={product.stock > 0 ? "in stock" : "out of stock"} />
        <meta property="product:brand" content={product.brand || "Gold Standard"} />
        <meta property="product:category" content={product.category?.name || "Drinks"} />
        {product.origin && (
          <meta property="product:retailer_item_id" content={product.id.toString()} />
        )}
        {product.rating && (
          <meta property="product:rating:value" content={product.rating.toString()} />
        )}
        {product.reviewCount && (
          <meta property="product:rating:count" content={product.reviewCount.toString()} />
        )}
        
        {/* Twitter Card Tags - Enhanced */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${product.name} - ${product.brand} | KES ${formatPrice(product.price)} | Gold Standard`} />
        <meta name="twitter:description" content={`Buy ${product.name} by ${product.brand} online in Kenya. ${product.description?.substring(0, 200) || `Premium ${product.category?.name || 'drink'}`} ${product.origin ? `from ${product.origin}` : ''}. Fast delivery in Nairobi.`} />
        <meta name="twitter:image" content={product.images?.[0] || product.image} />
        <meta name="twitter:image:alt" content={`${product.name} by ${product.brand} - Premium ${product.category?.name || 'drink'} - Gold Standard Kenya`} />
        
        {/* Structured Data - Product */}
        {structuredData && (
          <script type="application/ld+json">
            {JSON.stringify(structuredData)}
          </script>
        )}
        
        {/* Structured Data - BreadcrumbList */}
        {breadcrumbStructuredData && (
          <script type="application/ld+json">
            {JSON.stringify(breadcrumbStructuredData)}
          </script>
        )}
        
        {/* Structured Data - FAQPage */}
        {faqStructuredData && (
          <script type="application/ld+json">
            {JSON.stringify(faqStructuredData)}
          </script>
        )}
      </Helmet>

      {/* Navigation */}
      <Navigation />

      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 md:py-6 lg:py-8 pb-24 sm:pb-6 lg:pb-8">
        {/* Breadcrumb Navigation - Enhanced for SEO */}
        <nav className="mb-3 sm:mb-4 md:mb-6" aria-label="Breadcrumb" itemScope itemType="https://schema.org/BreadcrumbList">
          <ol className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm">
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <Link to="/" className="text-muted-foreground hover:text-wine transition-colors" itemProp="item">
                <span itemProp="name">Home</span>
              </Link>
              <meta itemProp="position" content="1" />
            </li>
            <li className="text-muted-foreground" aria-hidden="true">/</li>
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <Link to={`/category/${product.category?.name?.toLowerCase() || 'products'}`} className="text-muted-foreground hover:text-wine transition-colors" itemProp="item">
                <span itemProp="name">{product.category?.name?.charAt(0).toUpperCase() + product.category?.name?.slice(1) || 'Products'}</span>
          </Link>
              <meta itemProp="position" content="2" />
            </li>
            <li className="text-muted-foreground" aria-hidden="true">/</li>
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem" className="text-wine font-medium truncate max-w-[200px] sm:max-w-none">
              <span itemProp="name">{product.name}</span>
              <meta itemProp="position" content="3" />
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[720px_1fr] gap-5 sm:gap-6 lg:gap-10">
          {/* Product Image */}
          <div>
            {(() => {
              const images = product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : []);
              const total = images.length;
              const prev = () => setSelectedImage(i => (i - 1 + total) % total);
              const next = () => setSelectedImage(i => (i + 1) % total);
              return (
                <>
                  {/* Main image with arrows */}
                  <div className="relative bg-white border rounded-xl p-3 flex items-center justify-center group overflow-hidden">
                    <img
                      key={selectedImage}
                      src={images[selectedImage] || ''}
                      alt={`${product.name} by ${product.brand} - Premium ${product.category?.name || 'drink'}`}
                      className="max-h-[560px] sm:max-h-[680px] lg:max-h-[820px] w-full object-contain transition-opacity duration-200 cursor-zoom-in"
                      loading="eager"
                      decoding="async"
                      width="820"
                      height="820"
                      fetchpriority="high"
                      onClick={() => setLightboxOpen(true)}
                    />
                    {/* Zoom hint overlay */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-black/30 rounded-full p-2">
                        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0zm0 0l.01.01" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 8v6M8 11h6" /></svg>
                      </div>
                    </div>

                    {total > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={prev}
                          aria-label="Previous image"
                          className="absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-full bg-white/90 hover:bg-white shadow border border-gray-200 transition-colors"
                        >
                          <ChevronLeft className="h-5 w-5 text-gray-700" />
                        </button>
                        <button
                          type="button"
                          onClick={next}
                          aria-label="Next image"
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-full bg-white/90 hover:bg-white shadow border border-gray-200 transition-colors"
                        >
                          <ChevronRight className="h-5 w-5 text-gray-700" />
                        </button>

                        {/* Dot indicators */}
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                          {images.map((_, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setSelectedImage(i)}
                              aria-label={`View image ${i + 1}`}
                              className={`w-1.5 h-1.5 rounded-full transition-colors ${i === selectedImage ? 'bg-wine' : 'bg-gray-300 hover:bg-gray-500'}`}
                            />
                          ))}
                        </div>

                        {/* Counter */}
                        <div className="absolute top-3 right-3 text-xs font-medium bg-black/40 text-white px-2 py-0.5 rounded-full">
                          {selectedImage + 1} / {total}
                        </div>
                      </>
                    )}
                  </div>

                  <p className="mt-2 text-[11px] text-muted-foreground text-center">
                    * image is for display purpose only
                  </p>

                  {/* Thumbnails */}
                  {total > 1 && (
                    <div className="mt-3 sm:mt-4 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                      {images.map((image, index) => (
                        <button
                          key={`${image}-${index}`}
                          type="button"
                          onClick={() => setSelectedImage(index)}
                          aria-label={`View image ${index + 1} of ${total}`}
                          className={`flex-none w-16 h-16 sm:w-20 sm:h-20 overflow-hidden rounded-lg border-2 transition-colors ${
                            selectedImage === index ? 'border-wine' : 'border-muted hover:border-gray-400'
                          }`}
                        >
                          <img
                            src={image}
                            alt={`${product.name} - view ${index + 1}`}
                            className="h-full w-full object-contain bg-white"
                            loading={index === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            width="84"
                            height="84"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Product Details */}
          <div className="w-full max-w-none border border-gray-200 rounded-xl p-5 bg-white">
            <div className="flex items-start justify-between gap-3 sm:gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {(discountPercentage > 0 || (product as any)?.isOnOffer) && (
                    <Badge className="bg-wine text-white text-xs px-2 py-0.5 rounded">
                      Holiday Special
                    </Badge>
                  )}
                  {(product as any)?.isInShipment && (
                    <Badge className="bg-blue-600 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 shadow-[0_0_10px_2px_rgba(37,99,235,0.4)] animate-pulse">
                      In Shipment · Arriving Soon
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-gray-900">
                    {product.name}
                  </h1>
                  {product.stock > 0 ? (
                    <Badge className="bg-green-100 text-green-700 border border-green-200 text-xs px-2.5 py-0.5 rounded-full font-medium shrink-0 shadow-[0_0_8px_2px_rgba(34,197,94,0.4)] animate-pulse">
                      Available
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="text-xs px-2.5 py-0.5 rounded-full font-medium shrink-0 shadow-[0_0_8px_2px_rgba(239,68,68,0.4)] animate-pulse">
                      Out of Stock
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {product.volume && (
                    <span>{product.volume}</span>
                  )}
                  {(product.rating ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1 text-gray-900">
                      <Star className="h-4 w-4 text-gold fill-gold" />
                      <span className="font-medium">{product.rating}</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 whitespace-nowrap">
                    KES {formatPrice(displayPrice)}
                  </div>
                  {hasDiscount && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-sm text-muted-foreground line-through whitespace-nowrap">
                        KES {formatPrice(displayOriginalPrice)}
                      </div>
                      {discountPercentage > 0 && (
                        <Badge className="text-xs bg-red-500 text-white border-0">
                          {discountPercentage}% OFF
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Size selector (SKUs) — hidden when the only SKU is the internal PRICE placeholder */}
            {product.skus && product.skus.length > 0 && !(product.skus.length === 1 && product.skus[0].code === 'PRICE') && (
              <div className="mt-6">
                <div className="text-sm font-semibold text-gray-900 mb-2">Size</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {product.skus.map((sku) => {
                    const isSelected = selectedSku === sku.code;
                    const label = String(sku.code || "").replace(/[_-]+/g, " ").trim();
                    const skuHasDiscount = !!sku.originalPrice && sku.originalPrice > sku.price;
                    return (
                      <button
                        key={sku.code}
                        type="button"
                        onClick={() => setSelectedSku(sku.code)}
                        className={`rounded-lg border px-3 py-2.5 text-center text-xs font-semibold leading-tight transition-colors min-h-[64px] ${
                          isSelected ? "border-wine text-wine" : "border-gray-200 text-gray-900 hover:border-wine/60"
                        }`}
                        aria-pressed={isSelected}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <div>{label}</div>
                          <div className={`text-[11px] font-bold ${isSelected ? "text-wine" : "text-gray-900"}`}>
                            KES {formatPrice(sku.price)}
                          </div>
                          {skuHasDiscount && (
                            <div className="text-[10px] text-muted-foreground line-through">
                              KES {formatPrice(sku.originalPrice)}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick-spec cards */}
            {(() => {
              const specs = (product as any).specs;
              const chips = [
                { label: 'Make',         value: product.category?.name,  Icon: Car          },
                { label: 'Year',         value: specs?.year,             Icon: CalendarDays },
                { label: 'Fuel',         value: specs?.fuel,             Icon: Fuel         },
                { label: 'Transmission', value: specs?.transmission,     Icon: Settings2    },
                { label: 'Mileage',      value: specs?.mileage,          Icon: Gauge        },
                { label: 'Drive',        value: specs?.drive,            Icon: NavIcon      },
                { label: 'Condition',    value: specs?.condition,        Icon: Shield       },
                { label: 'Location',     value: specs?.location,         Icon: MapPin       },
              ].filter(c => c.value);
              if (!chips.length) return null;
              return (
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                  {chips.map(({ label, value, Icon }) => (
                    <div key={label} className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-2.5 py-2.5 sm:px-3 sm:py-3 shadow-sm">
                      <div className="flex-none flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-gray-100">
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-700" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wide leading-none mb-0.5">{label}</p>
                        <p className="text-[11px] sm:text-xs font-bold text-gray-900 truncate leading-tight">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Actions */}
            <div className="mt-7 sm:mt-8 flex flex-col gap-2.5 sm:gap-3 w-full sm:max-w-sm mx-auto">
              <Button
                onClick={() => setEnquiryOpen(true)}
                disabled={product.stock <= 0}
                className="w-full h-10 sm:h-12 text-sm sm:text-base bg-wine hover:bg-wine/90 text-white"
              >
                Send Enquiry
              </Button>
              <Button
                onClick={handleWhatsAppOrder}
                variant="outline"
                className="w-full h-10 sm:h-12 text-sm sm:text-base border-green-600 text-green-700 hover:bg-green-50"
                disabled={product.stock <= 0}
              >
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                WhatsApp
              </Button>
              <button
                type="button"
                onClick={() => setIsFavorite(v => !v)}
                className="w-full h-10 sm:h-12 flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white hover:border-yellow-500 hover:bg-yellow-50 hover:text-yellow-700 text-sm font-medium text-gray-700 transition-colors group/fav"
                aria-label={isFavorite ? "Remove from favourites" : "Add to favourites"}
              >
                <Heart className={`h-4 w-4 sm:h-5 sm:w-5 transition-colors ${isFavorite ? "text-wine fill-wine" : "text-gray-500 group-hover/fav:text-yellow-500"}`} />
                {isFavorite ? "Saved to Favourites" : "Save to Favourites"}
              </button>

              {/* Social share buttons */}
              <div className="flex gap-2">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 h-10 sm:h-12 flex items-center justify-center gap-2 rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium transition-colors"
                  aria-label="Share on Facebook"
                >
                  <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  Facebook
                </a>
                <a
                  href="https://www.instagram.com/goldstandardcars.ke?bqrl=MTZobnlzeHIwbTI3eA=="
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(window.location.href); } catch {}
                    toast({ title: "Link copied", description: "Paste the link in your Instagram story or DM." });
                  }}
                  className="flex-1 h-10 sm:h-12 flex items-center justify-center gap-2 rounded-md border border-pink-200 bg-pink-50 hover:bg-pink-100 text-pink-700 text-sm font-medium transition-colors"
                  aria-label="Share on Instagram"
                >
                  <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                  </svg>
                  Instagram
                </a>
              </div>
            </div>

            <div className="mt-2.5 sm:mt-3 w-full sm:max-w-sm flex gap-2 mx-auto">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    toast({ title: "Link copied", description: "Product link copied to clipboard." });
                  } catch {
                    toast({ title: "Copy failed", description: "Could not copy the link." });
                  }
                }}
                className="flex-1 h-10 sm:h-11 flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
              >
                <Copy className="h-4 w-4" />
                Copy Link
              </button>
              <button
                type="button"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: product.name, url: window.location.href }).catch(() => {});
                  } else {
                    toast({ title: "Share", description: "Use Copy Link to share this product." });
                  }
                }}
                className="flex-1 h-10 sm:h-11 flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            </div>
          </div>
        </div>

        {/* Features + Reviews (Tabs) */}
        <section className="mt-6 sm:mt-10" aria-label="Product details tabs">
          <Tabs defaultValue="features">
            <TabsList className="grid w-full grid-cols-2 h-10">
              <TabsTrigger value="features" className="text-sm">
                Features
              </TabsTrigger>
              <TabsTrigger value="reviews" className="text-sm">
                Reviews
              </TabsTrigger>
            </TabsList>

            <TabsContent value="features" className="mt-3">
              {(() => {
                // Try to parse description as grouped features JSON
                let groups: { title: string; items: string[] }[] = []
                try {
                  const parsed = JSON.parse(product.description || '[]')
                  if (Array.isArray(parsed) && parsed.every((g: any) => typeof g.title === 'string' && Array.isArray(g.items))) {
                    groups = parsed
                  }
                } catch { /* not JSON */ }

                if (groups.length === 0) {
                  return (
                    <Card className="border bg-white">
                      <CardContent className="p-6 flex flex-col items-center justify-center gap-2 text-center py-10">
                        <CheckCircle className="h-8 w-8 text-gray-300" />
                        <p className="text-sm text-gray-400">No features listed for this vehicle yet.</p>
                      </CardContent>
                    </Card>
                  )
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {groups.map((group, gi) => (
                      <Card key={gi} className="border bg-white overflow-hidden">
                        {group.title && (
                          <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
                            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">{group.title}</h3>
                          </div>
                        )}
                        <CardContent className="p-3">
                          <ul className="divide-y divide-gray-100">
                            {Array.from({ length: Math.ceil(group.items.length / 2) }, (_, row) => (
                              <li key={row} className="grid grid-cols-2 divide-x divide-gray-100">
                                {[0, 1].map((col) => {
                                  const item = group.items[row * 2 + col];
                                  return item ? (
                                    <span key={col} className="flex items-center gap-2 py-2 px-3 hover:bg-gray-50 transition-colors">
                                      <svg className="h-3.5 w-3.5 text-green-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                      </svg>
                                      <span className="text-xs text-gray-700 leading-tight">{item}</span>
                                    </span>
                                  ) : <span key={col} />;
                                })}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )
              })()}
            </TabsContent>

            <TabsContent value="reviews" className="mt-3">
              <Card className="border bg-white">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-gray-900">Reviews</h2>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                        Verified customer feedback for this product.
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.floor(product.rating || 0)
                                ? "text-gold fill-gold"
                                : "text-muted-foreground"
                            }`}
                          />
                        ))}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-gray-900">
                        {product.rating ?? 0} / 5
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {product.reviewCount ?? 0} reviews
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-4">
                    {reviews.length === 0 ? (
                      <div className="rounded-lg bg-muted/30 p-3 sm:p-4 text-sm text-muted-foreground">
                        No reviews yet — be the first to review this product.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {reviews.map((review) => (
                          <div key={review.id} className="border-b border-muted pb-4 last:border-b-0 last:pb-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-gray-900">{review.customerName}</span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3.5 w-3.5 ${
                                    i < review.rating ? "text-gold fill-gold" : "text-muted-foreground"
                                  }`}
                                />
                              ))}
                            </div>
                            {review.title && (
                              <div className="text-sm font-medium text-gray-900 mt-1">{review.title}</div>
                            )}
                            <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {reviewSubmitted && !showReviewForm && (
                      <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-800">
                        Thanks! Your review has been submitted and is pending approval.
                      </div>
                    )}

                    {!showReviewForm ? (
                      <Button variant="outline" size="sm" onClick={() => setShowReviewForm(true)}>
                        Write a Review
                      </Button>
                    ) : (
                      <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-lg border p-3 sm:p-4">
                        <div>
                          <label className="text-xs font-medium text-gray-700 mb-1 block">Your rating</label>
                          <StarRatingInput
                            value={reviewForm.rating}
                            onChange={(rating) => setReviewForm(prev => ({ ...prev, rating }))}
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input
                            name="customerName"
                            placeholder="Your name"
                            value={reviewForm.customerName}
                            onChange={handleReviewInputChange}
                            required
                          />
                          <Input
                            name="customerEmail"
                            type="email"
                            placeholder="Email (optional)"
                            value={reviewForm.customerEmail}
                            onChange={handleReviewInputChange}
                          />
                        </div>
                        <Input
                          name="title"
                          placeholder="Review title (optional)"
                          value={reviewForm.title}
                          onChange={handleReviewInputChange}
                        />
                        <Textarea
                          name="comment"
                          placeholder="Share your experience with this product..."
                          value={reviewForm.comment}
                          onChange={handleReviewInputChange}
                          rows={3}
                          required
                        />
                        {/* Honeypot field - hidden from real users, catches basic bots */}
                        <input
                          type="text"
                          name="website"
                          value={reviewForm.website}
                          onChange={handleReviewInputChange}
                          tabIndex={-1}
                          autoComplete="off"
                          className="hidden"
                          aria-hidden="true"
                        />
                        <div className="flex gap-2">
                          <Button type="submit" size="sm" disabled={isSubmittingReview}>
                            {isSubmittingReview ? "Submitting..." : "Submit Review"}
                          </Button>
                          <Button type="button" variant="ghost" size="sm" onClick={() => setShowReviewForm(false)}>
                            Cancel
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>

        {/* You may also like */}
        {filteredRelatedProducts.length > 0 && (
          <section
            className="mt-0 sm:mt-4"
            aria-label="You may also like"
            itemScope
            itemType="https://schema.org/ItemList"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900" itemProp="name">You may also like</h2>
                <div className="mt-1 w-10 h-0.5 bg-wine rounded-full" />
              </div>
              <Link to="/vehicles" className="text-sm text-wine hover:underline font-medium">View all</Link>
            </div>
            <meta itemProp="numberOfItems" content={filteredRelatedProducts.slice(0, 4).length.toString()} />
            {/* Mobile: horizontal scroll | Tablet+: 4-col grid */}
            <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide sm:grid sm:grid-cols-2 md:grid-cols-4 sm:gap-4 sm:overflow-visible sm:pb-0">
              {filteredRelatedProducts.slice(0, 4).map((relatedProduct, index) => (
                <div key={relatedProduct.id} className="flex-none w-[62vw] max-w-[220px] sm:w-auto sm:max-w-none snap-start" itemScope itemType="https://schema.org/ListItem">
                  <meta itemProp="position" content={(index + 1).toString()} />
                  <Link to={`/product/${productSlug(relatedProduct)}`} className="group block h-full">
                    <div className="rounded-xl overflow-hidden border border-gray-100 bg-white shadow-sm active:scale-95 sm:hover:shadow-lg sm:hover:-translate-y-1 transition-all duration-300 flex flex-col h-full touch-manipulation">
                      {/* Image */}
                      <div className="relative overflow-hidden bg-gray-50 aspect-[4/3]">
                        <img
                          src={relatedProduct.image || '/placeholder-product.jpg'}
                          alt={relatedProduct.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                        {relatedProduct.category?.name && (
                          <span className="absolute top-2 left-2 bg-white/90 text-gray-700 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                            {relatedProduct.category.name}
                          </span>
                        )}
                        {getBestDiscountFromSKU(relatedProduct) > 0 && (
                          <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            -{Math.round(getBestDiscountFromSKU(relatedProduct))}%
                          </span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-3 flex flex-col gap-1.5 flex-1">
                        <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 leading-snug group-hover:text-wine transition-colors">
                          {relatedProduct.name}
                        </h3>

                        <div className="mt-auto pt-1 flex items-end justify-between gap-2">
                          <div>
                            <div className="text-sm sm:text-base font-bold text-wine">
                              KES {formatPrice(relatedProduct.skus?.length ? relatedProduct.skus[0].price : relatedProduct.price)}
                            </div>
                            {relatedProduct.originalPrice && relatedProduct.originalPrice > relatedProduct.price && (
                              <div className="text-[10px] text-gray-400 line-through">
                                KES {formatPrice(relatedProduct.originalPrice)}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              const msg = `Hello! I would like to inquire about *${relatedProduct.name}*\nPrice: KES ${formatPrice(relatedProduct.price)}\n\nVehicle Link: ${window.location.origin}/product/${productSlug(relatedProduct)}`;
                              window.open(`https://wa.me/254725069988?text=${encodeURIComponent(msg)}`, '_blank');
                            }}
                            className="flex-none flex items-center justify-center h-8 w-8 rounded-full bg-green-50 active:bg-green-100 text-green-600 transition-colors touch-manipulation"
                            aria-label="Inquire on WhatsApp"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      
      {/* Footer */}
      <Footer />

      {/* Sticky mobile Add to Cart bar */}
      {product.stock > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur border-t p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:hidden">
          <div className="container mx-auto px-2 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col gap-0.5 min-w-0">
                {product.skus && product.skus.length > 0 && selectedSku ? (
                  (() => {
                    const selectedSkuData = product.skus.find(sku => sku.code === selectedSku);
                    return selectedSkuData ? (
                      <div className="flex items-baseline gap-1 flex-wrap">
                        <span className="text-xs font-semibold text-gray-700">{selectedSkuData.code}:</span>
                        <span className="text-sm font-bold text-wine">{formatPrice(selectedSkuData.price)}</span>
                        {selectedSkuData.originalPrice && (
                          <span className="text-[10px] text-muted-foreground line-through">{formatPrice(selectedSkuData.originalPrice)}</span>
                        )}
                      </div>
                    ) : null;
                  })()
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-base font-bold text-wine">{formatPrice(product.price)}</span>
                    {product.originalPrice && (
                      <span className="text-xs text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => setEnquiryOpen(true)}
                className="flex-1 bg-wine hover:bg-wine-light text-white text-xs px-3 py-2 min-h-[44px]"
              >
                Send Enquiry
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleWhatsAppOrder}
                className="flex-1 border-green-600 text-green-700 hover:bg-green-50 text-xs px-3 py-2 min-h-[44px]"
              >
                <MessageCircle className="h-4 w-4 mr-1 shrink-0" />
                WhatsApp
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Enquiry Modal ── */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4" onClick={() => setEnquiryOpen(false)}>
          <div
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-base font-bold text-gray-900">Send Enquiry</h2>
                <p className="text-xs text-gray-400 mt-0.5">We'll get back to you shortly</p>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                aria-label="Close"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* Auto-filled product info */}
            <div className="mx-5 mt-4 flex items-center gap-3 rounded-xl bg-gray-50 border border-gray-100 p-3">
              {(product.images?.[0] || product.image) && (
                <img src={product.images?.[0] || product.image} alt={product.name} className="h-14 w-14 object-contain rounded-lg bg-white border border-gray-100 flex-shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 line-clamp-1">{product.name}</p>
                {product.brand && <p className="text-[11px] text-gray-500">{product.brand}</p>}
                <p className="text-sm font-bold text-wine mt-0.5">KES {formatPrice(displayPrice)}</p>
              </div>
            </div>

            {/* Form */}
            <form
              className="px-5 py-4 space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setEnquirySubmitting(true);
                const { name, email, phone, address } = enquiryForm;
                const skuText = selectedSku ? ` (${selectedSku})` : '';

                try {
                  // Save to DB + trigger emails
                  await apiService.createEnquiry({
                    customerName: name,
                    customerEmail: email,
                    customerPhone: phone,
                    customerAddress: address || undefined,
                    productId: product.id,
                    productName: product.name,
                    productPrice: displayPrice,
                    productSku: selectedSku || undefined,
                    vehicleLink: window.location.href,
                  });
                } catch (err) {
                  console.error('Enquiry save failed', err);
                  toast({ title: "Error", description: "Could not send enquiry. Please try again.", variant: "destructive" });
                  setEnquirySubmitting(false);
                  return;
                }

                setEnquirySubmitting(false);
                setEnquirySent(true);
                setTimeout(() => {
                  setEnquiryOpen(false);
                  setEnquirySent(false);
                  setEnquiryForm({ name: "", email: "", phone: "", address: "" });
                }, 1500);
                toast({ title: "Enquiry sent!", description: "We'll be in touch shortly." });
              }}
            >
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Full Name <span className="text-red-500">*</span></label>
                <Input
                  placeholder="e.g. John Kamau"
                  value={enquiryForm.name}
                  onChange={(e) => setEnquiryForm(f => ({ ...f, name: e.target.value }))}
                  required
                  className="h-10 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Phone / Contact <span className="text-red-500">*</span></label>
                <Input
                  type="tel"
                  placeholder="e.g. 0712 345678"
                  value={enquiryForm.phone}
                  onChange={(e) => setEnquiryForm(f => ({ ...f, phone: e.target.value }))}
                  required
                  className="h-10 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Email <span className="text-red-500">*</span></label>
                <Input
                  type="email"
                  placeholder="e.g. john@email.com"
                  value={enquiryForm.email}
                  onChange={(e) => setEnquiryForm(f => ({ ...f, email: e.target.value }))}
                  required
                  className="h-10 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Location / Address <span className="text-gray-400 font-normal">(optional)</span></label>
                <Input
                  placeholder="e.g. Westlands, Nairobi"
                  value={enquiryForm.address}
                  onChange={(e) => setEnquiryForm(f => ({ ...f, address: e.target.value }))}
                  className="h-10 text-sm"
                />
              </div>

              <Button
                type="submit"
                disabled={enquirySubmitting || enquirySent}
                className={`w-full h-11 font-semibold text-sm mt-1 transition-colors ${enquirySent ? 'bg-green-500 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                {enquirySent ? "Enquiry Sent ✓" : enquirySubmitting ? "Sending..." : "Send Enquiry"}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* ── Lightbox ── */}
      {lightboxOpen && (() => {
        const images = product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : []);
        const total = images.length;
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 h-9 w-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            {/* Counter */}
            {total > 1 && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium bg-black/30 px-3 py-1 rounded-full">
                {selectedImage + 1} / {total}
              </div>
            )}

            {/* Prev */}
            {total > 1 && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setSelectedImage(i => (i - 1 + total) % total); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 h-11 w-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>
            )}

            {/* Image */}
            <img
              src={images[selectedImage]}
              alt={`${product.name} - image ${selectedImage + 1}`}
              className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Next */}
            {total > 1 && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setSelectedImage(i => (i + 1) % total); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 h-11 w-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            )}

            {/* Dot strip */}
            {total > 1 && (
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setSelectedImage(i); }}
                    className={`w-2 h-2 rounded-full transition-colors ${i === selectedImage ? 'bg-white' : 'bg-white/35 hover:bg-white/60'}`}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};

export default Product;
