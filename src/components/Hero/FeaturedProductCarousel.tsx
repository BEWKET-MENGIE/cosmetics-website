'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import type { Product } from '@/types';
import { formatETB } from '@/lib/format';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const ROTATION_MS = 3000;
const VISIBLE_PRODUCTS = 4;

interface FeaturedProductCarouselProps {
  products: Product[];
}

export function FeaturedProductCarousel({ products }: FeaturedProductCarouselProps) {
  const [offset, setOffset] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || products.length < 2) return;

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setOffset((current) => (current + 1) % products.length);
      }
    }, ROTATION_MS);

    return () => window.clearInterval(interval);
  }, [products.length, reducedMotion]);

  const visibleProducts = Array.from(
    { length: Math.min(VISIBLE_PRODUCTS, products.length) },
    (_, index) => products[(offset + index) % products.length],
  );

  return (
    <ul
      aria-label="Recently added products"
      aria-live="off"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {visibleProducts.map((product) => (
        <li key={product.id} className="animate-fade-up motion-reduce:animate-none">
          <article className="group relative h-80 w-full overflow-hidden rounded-2xl bg-[#18352B] text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
            <div className="absolute inset-0 overflow-hidden">
              <Image
                src={product.image}
                alt={product.name}
                fill
                unoptimized
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/45 to-slate-950/10" />
            </div>

            <div className="absolute inset-x-5 bottom-6 z-10 text-white">
              <span className="mb-2 inline-block rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                {product.category}
              </span>
              <h3 className="line-clamp-2 font-serif text-lg font-semibold sm:text-xl">
                {product.name}
              </h3>
              <div className="mt-2 flex items-center justify-center gap-3">
                <span className="text-sm font-bold sm:text-base">
                  {formatETB(product.price)}
                </span>
                <span
                  className="flex items-center gap-1 text-xs font-medium text-amber-300"
                  aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}
                >
                  <Star size={13} fill="currentColor" aria-hidden="true" />
                  {product.rating.toFixed(1)}
                </span>
              </div>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
