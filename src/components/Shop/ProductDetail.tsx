// src/components/Shop/ProductDetail.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Heart, Minus, Plus, RotateCcw, ShoppingBag, Star, Truck } from 'lucide-react';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { formatETB } from '@/lib/format';
import { ProductUsageGuide } from '@/components/common/ProductUsageGuide';

interface ProductDetailProps {
  product: Product;
}

const SUMMARY_CLASS =
  'flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:text-rose-600 [&::-webkit-details-marker]:hidden';

export const ProductDetail: React.FC<ProductDetailProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();
  const liked = has(product.id);

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="grid items-start gap-7 lg:grid-cols-12 lg:gap-10">
      {/* Compact Image Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-sm lg:col-span-5">
        <div className="aspect-[4/3] sm:aspect-square lg:max-h-[450px] lg:w-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
          />
        </div>
        {(product.isBestSeller || product.isNew) && (
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.isBestSeller && (
              <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                Best Seller
              </span>
            )}
            {product.isNew && (
              <span className="rounded-full bg-rose-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                New
              </span>
            )}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
            {product.category}
          </p>
          <div className="flex items-center gap-1.5 text-xs sm:text-sm">
            <Star size={15} className="fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="font-semibold text-slate-800">{product.rating.toFixed(1)}</span>
            <span className="text-slate-500">({product.reviewsCount} reviews)</span>
          </div>
        </div>

        <h1 className="mt-1.5 font-serif text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
          {product.name}
        </h1>

        <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {formatETB(product.price)}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.description}</p>

        {/* Quantity + Primary Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <div className="flex items-center rounded-full border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="cursor-pointer rounded-l-full p-2.5 text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={15} aria-hidden="true" />
            </button>
            <span className="min-w-9 text-center text-sm font-bold" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(99, q + 1))}
              aria-label="Increase quantity"
              className="cursor-pointer rounded-r-full p-2.5 text-slate-600 transition-colors hover:bg-slate-100"
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="flex min-w-44 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-rose-200/70 transition-colors hover:bg-rose-600 sm:flex-initial"
          >
            {added ? <Check size={17} aria-hidden="true" /> : <ShoppingBag size={17} aria-hidden="true" />}
            {added ? 'Added to bag' : 'Add to Bag'}
          </button>

          <button
            type="button"
            onClick={() => toggle(product.id)}
            aria-pressed={liked}
            aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
            className="cursor-pointer rounded-full border border-slate-200 bg-white p-3 text-slate-600 transition-colors hover:border-rose-200 hover:text-rose-500"
          >
            <Heart size={18} className={liked ? 'fill-rose-500 text-rose-500' : ''} />
          </button>
        </div>

        {/* Compact Perks */}
        <ul className="mt-5 grid gap-2 text-xs font-medium text-slate-700 sm:grid-cols-2">
          <li className="flex items-center gap-2.5 rounded-xl bg-rose-50/90 px-3.5 py-2.5">
            <Truck size={16} className="shrink-0 text-rose-600" aria-hidden="true" />
            <span>Free shipping over {formatETB(FREE_SHIPPING_THRESHOLD)}</span>
          </li>
          <li className="flex items-center gap-2.5 rounded-xl bg-rose-50/90 px-3.5 py-2.5">
            <RotateCcw size={16} className="shrink-0 text-rose-600" aria-hidden="true" />
            <span>30-day returns</span>
          </li>
        </ul>

        {/* Accordions */}
        <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          <details className="group" name="product-info">
            <summary className={SUMMARY_CLASS}>
              How to use
              <Plus size={15} aria-hidden="true" className="transition-transform group-open:rotate-45" />
            </summary>
            <div className="px-4 pb-3">
              <ProductUsageGuide products={[{ name: product.name, category: product.category }]} compact />
            </div>
          </details>
          <details className="group" name="product-info">
            <summary className={SUMMARY_CLASS}>
              Shipping &amp; delivery
              <Plus size={15} aria-hidden="true" className="transition-transform group-open:rotate-45" />
            </summary>
            <p className="px-4 pb-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Orders ship within 1 to 2 business days and usually arrive in 2 to 5 business days.{' '}
              <Link href="/legal/shipping" className="font-semibold text-rose-600 hover:underline">
                Shipping policy
              </Link>
            </p>
          </details>
          <details className="group" name="product-info">
            <summary className={SUMMARY_CLASS}>
              Returns
              <Plus size={15} aria-hidden="true" className="transition-transform group-open:rotate-45" />
            </summary>
            <p className="px-4 pb-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Not happy? Return it within 30 days of delivery for a refund or exchange.{' '}
              <Link href="/legal/returns" className="font-semibold text-rose-600 hover:underline">
                Returns policy
              </Link>
            </p>
          </details>
          <details className="group" name="product-info">
            <summary className={SUMMARY_CLASS}>
              Skin sensitivity
              <Plus size={15} aria-hidden="true" className="transition-transform group-open:rotate-45" />
            </summary>
            <p className="px-4 pb-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Everyone&apos;s skin is different. Patch test on your inner arm before first use and stop if
              you notice redness or itching.
            </p>
          </details>
        </div>
      </div>
    </div>
  );
};