import { memo } from "react";
import { Link } from "react-router-dom";
import { productSlug } from "@/lib/utils";
import { formatPrice } from "@/data/products";
import { Card } from "@/components/ui/card";

import type { Product } from "@/services/api";

type Props = {
  product: Product;
  onAddToCart?: (product: Product) => void;
  sizes?: string;
};

function getDiscount(product: any): number {
  let max = 0;
  if (product.skus?.length > 0) {
    product.skus.forEach((sku: any) => {
      if (sku.originalPrice && sku.originalPrice > sku.price) {
        const d = ((sku.originalPrice - sku.price) / sku.originalPrice) * 100;
        if (d > max) max = d;
      }
    });
  }
  return max;
}

export const VehicleCard = memo(function VehicleCard({
  product,
  onAddToCart,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
}: Props) {
  const specs = (product as any).specs || {};
  const inStock = (product.stock ?? 0) > 0;
  const isInShipment = !!(product as any).isInShipment;
  const discount = getDiscount(product);

  const price =
    product.skus && product.skus.length > 0
      ? product.skus[0].price
      : (product as any).price ?? 0;
  const originalPrice =
    product.skus && product.skus.length > 0
      ? product.skus[0].originalPrice
      : (product as any).originalPrice;

  const specChips = [specs.year, specs.fuel, specs.transmission].filter(Boolean);

  const conditionColor =
    specs.condition === "Brand New"
      ? "bg-emerald-500 text-white"
      : specs.condition
      ? "bg-gray-800/75 text-white backdrop-blur-sm"
      : "";

  return (
    <div className="group h-full">
      <Card className="overflow-hidden rounded-xl sm:rounded-2xl border border-gray-300 hover:border-wine/50 hover:shadow-2xl transition-all duration-300 bg-white flex flex-col h-full group-active:scale-[0.98]">

        {/* ── Image ── */}
        <Link
          to={`/product/${productSlug(product)}`}
          className="block relative bg-white shrink-0"
        >
          <div className="aspect-[16/10] overflow-hidden">
            <img
              src={product.image || "/placeholder-product.jpg"}
              alt={product.name}
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
              decoding="async"
              sizes={sizes}
            />
          </div>

          {/* Discount pill */}
          {discount > 0 && (
            <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-red-500 text-white text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-lg leading-none">
              -{Math.round(discount)}% OFF
            </span>
          )}

          {/* Condition badge bottom-right */}
          {specs.condition && (
            <span className={`absolute bottom-2 right-2 sm:bottom-3 sm:right-3 text-[9px] sm:text-[10px] font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow ${conditionColor}`}>
              {specs.condition}
            </span>
          )}

          {/* In Shipment badge */}
          {isInShipment && (
            <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-blue-600 text-white text-[9px] sm:text-[10px] font-bold px-2 py-1 rounded-full leading-none animate-pulse shadow-[0_0_8px_3px_rgba(37,99,235,0.7),0_0_20px_6px_rgba(37,99,235,0.35)]">
              Arriving Soon
            </div>
          )}

          {/* Sold overlay */}
          {!inStock && !isInShipment && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-white text-gray-900 text-xs font-bold px-4 py-1.5 rounded-full tracking-widest uppercase shadow-lg">
                Sold
              </span>
            </div>
          )}
        </Link>

        {/* ── Info ── */}
        <div className="p-2.5 sm:p-3 md:p-4 flex flex-col flex-1 gap-2">

          <Link to={`/product/${productSlug(product)}`} className="flex-1 min-w-0 space-y-1.5">
            {/* Name */}
            <h3 className="font-bold text-[12px] sm:text-[13px] md:text-[15px] text-gray-900 line-clamp-2 group-hover:text-wine transition-colors leading-snug">
              {product.name}
            </h3>

            {/* Spec chips — horizontal scroll on mobile to avoid wrapping */}
            {specChips.length > 0 && (
              <div className="flex gap-1 overflow-x-auto scrollbar-none pb-0.5 -mx-0.5 px-0.5">
                {specChips.map((chip, i) => (
                  <span
                    key={i}
                    className="shrink-0 text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full border border-gray-200 leading-tight whitespace-nowrap"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}
          </Link>

          {/* Price row */}
          <Link to={`/product/${productSlug(product)}`} className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-sm sm:text-base md:text-lg font-extrabold text-wine leading-none">
              {formatPrice(price)}
            </span>
            {originalPrice && originalPrice > price && (
              <span className="text-[10px] sm:text-xs text-gray-400 line-through leading-none">
                {formatPrice(originalPrice)}
              </span>
            )}
          </Link>

        </div>
      </Card>
    </div>
  );
});
