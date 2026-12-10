// src/components/Hero/FeaturedCarousel.tsx
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, ShoppingBag, Star } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatETB } from '@/lib/format';
import { productHref } from '@/lib/products';
import type { Product } from '@/types';

/** How fast the row glides while the mouse is over it, in pixels per second. */
const HOVER_SPEED = 90;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface FeaturedCarouselProps {
  products: Product[];
}

export function FeaturedCarousel({ products }: FeaturedCarouselProps) {
  const { addToCart } = useCart();

  const trackRef = useRef<HTMLUListElement>(null);
  const frame = useRef(0);
  const lastTime = useRef(0);
  const position = useRef(0);

  const [isLoopable, setIsLoopable] = useState(false);

  const items = products.length > 1 ? [...products, ...products] : products;

  const syncLoopState = useCallback(() => {
    const el = trackRef.current;
    if (!el || products.length <= 1) {
      setIsLoopable(false);
      return;
    }
    const halfWidth = el.scrollWidth / 2;
    setIsLoopable(halfWidth > el.clientWidth + 4);
  }, [products.length]);

  // Keep scroll position wrapped seamlessly across the duplicated half-track
  const wrapScrollIfNeeded = useCallback((el: HTMLUListElement) => {
    if (products.length <= 1) return;
    const halfWidth = el.scrollWidth / 2;
    if (halfWidth <= 0) return;

    if (el.scrollLeft >= halfWidth) {
      el.scrollLeft -= halfWidth;
      position.current = el.scrollLeft;
    } else if (el.scrollLeft <= 0) {
      el.scrollLeft += halfWidth;
      position.current = el.scrollLeft;
    }
  }, [products.length]);

  useEffect(() => {
    syncLoopState();
    const el = trackRef.current;
    if (el && products.length > 1 && el.scrollLeft === 0) {
      // Start slightly inside the first set so leftward scrolling can wrap immediately
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > el.clientWidth) {
        el.scrollLeft = 1;
        position.current = 1;
      }
    }

    window.addEventListener('resize', syncLoopState);
    return () => window.removeEventListener('resize', syncLoopState);
  }, [syncLoopState, products.length]);

  const stopAuto = useCallback(() => {
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
    lastTime.current = 0;
  }, []);

  useEffect(() => stopAuto, [stopAuto]);

  const handleTrackScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || !isLoopable) return;
    wrapScrollIfNeeded(el);
  }, [isLoopable, wrapScrollIfNeeded]);

  // Hover: glide continuously to the left in an infinite loop
  const startAuto = useCallback(() => {
    const el = trackRef.current;
    if (!el || !isLoopable || frame.current || prefersReducedMotion()) return;

    wrapScrollIfNeeded(el);
    position.current = el.scrollLeft;

    const tick = (now: number) => {
      const node = trackRef.current;
      if (!node) {
        frame.current = 0;
        return;
      }

      if (Math.abs(node.scrollLeft - position.current) > 2) {
        position.current = node.scrollLeft;
      }

      const elapsed = lastTime.current ? now - lastTime.current : 0;
      lastTime.current = now;

      position.current += (HOVER_SPEED * elapsed) / 1000;
      node.scrollLeft = position.current;
      wrapScrollIfNeeded(node);

      frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
  }, [isLoopable, wrapScrollIfNeeded]);

  // Arrow buttons: step one card at a time, wrapping seamlessly at either end
  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    stopAuto();

    const card = el.querySelector('li');
    const step = (card?.getBoundingClientRect().width ?? 288) + 20;

    if (isLoopable) {
      wrapScrollIfNeeded(el);
    }

    el.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const arrowButton =
    'hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#18352B]/20 text-[#18352B] transition-all duration-300 hover:border-rose-500 hover:bg-rose-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#18352B]/20 disabled:hover:bg-transparent disabled:hover:text-[#18352B] sm:inline-flex';

  return (
    <section
      aria-labelledby="bestsellers-heading"
      className="relative overflow-hidden bg-[#F8F5F0] py-16 sm:py-20 lg:py-24"
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-rose-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-rose-600 sm:text-sm">
              <span aria-hidden="true" className="h-px w-8 bg-rose-500" />
              Handpicked Essentials
            </span>
            <h2
              id="bestsellers-heading"
              className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#18352B] sm:text-4xl lg:text-5xl"
            >
              Our Bestsellers
              <span className="block italic text-rose-500">Spotlight</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!isLoopable && products.length <= 1}
              aria-label="Show previous products"
              className={arrowButton}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!isLoopable && products.length <= 1}
              aria-label="Show next products"
              className={arrowButton}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <Link
              href="/shop"
              className="group hidden shrink-0 items-center gap-2 rounded-full border border-[#18352B]/20 px-5 py-3 text-sm font-semibold text-[#18352B] transition-all duration-300 hover:border-rose-500 hover:bg-rose-500 hover:text-white lg:inline-flex"
            >
              View All Products
              <ArrowUpRight
                size={17}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Row: the mouse only controls the scrolling while it is over this block */}
        <div
          className="relative"
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') startAuto();
          }}
          onPointerLeave={stopAuto}
        >
          <ul
            ref={trackRef}
            tabIndex={0}
            aria-label="Bestselling products"
            onScroll={handleTrackScroll}
            className="-mx-4 flex gap-5 overflow-x-auto px-4 py-4 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 sm:mx-0 sm:px-1 [&::-webkit-scrollbar]:hidden [@media(hover:none)]:snap-x [@media(hover:none)]:snap-mandatory"
          >
            {items.map((product, index) => (
              <li
                key={`${product.id}-${index}`}
                aria-hidden={index >= products.length}
                className="w-[17rem] shrink-0 sm:w-72 [@media(hover:none)]:snap-start"
              >
                <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#18352B]/10 bg-white shadow-sm transition-all duration-300 focus-within:ring-2 focus-within:ring-rose-500 hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl motion-reduce:transform-none">
                  {/* Photo: always square, so every card has the same height */}
                  <div className="relative aspect-square overflow-hidden bg-[#F8F5F0]">
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      draggable={false}
                      sizes="(min-width: 640px) 288px, 272px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 flex flex-col gap-1">
                      {product.isBestSeller && (
                        <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                          Best Seller
                        </span>
                      )}
                      {product.isNew && (
                        <span className="rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                          New
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col p-5">
                    <span className="inline-block self-start rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-600">
                      {product.category}
                    </span>

                    <h3 className="mt-3 line-clamp-1 font-serif text-lg font-semibold text-[#18352B]">
                      {/* The ::after layer makes the whole card clickable with a single link */}
                      <Link
                        href={productHref(product)}
                        tabIndex={index >= products.length ? -1 : undefined}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <p
                      className="mt-1 flex items-center gap-1 text-xs font-medium text-amber-500"
                      aria-label={`Rated ${product.rating.toFixed(1)} out of 5 from ${product.reviewsCount} reviews`}
                    >
                      <Star size={13} fill="currentColor" aria-hidden="true" />
                      <span aria-hidden="true">
                        {product.rating.toFixed(1)}{' '}
                        <span className="text-[#18352B]/50">({product.reviewsCount})</span>
                      </span>
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-5">
                      <span className="text-base font-bold text-[#18352B]">{formatETB(product.price)}</span>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        tabIndex={index >= products.length ? -1 : undefined}
                        aria-label={`Add ${product.name} to bag`}
                        className="relative z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#F8F5F0] text-[#18352B] transition-all duration-300 hover:bg-rose-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                      >
                        <ShoppingBag size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          {/* Edge fades */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 hidden w-12 bg-linear-to-r from-[#F8F5F0] to-transparent transition-opacity duration-300 sm:block ${
              isLoopable ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 hidden w-12 bg-linear-to-l from-[#F8F5F0] to-transparent transition-opacity duration-300 sm:block ${
              isLoopable ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        <p className="mt-2 hidden text-center text-xs text-[#18352B]/60 [@media(hover:hover)]:block">
          Hover over the row to browse continuously, or use the arrows.
        </p>

        {/* View all (small screens) */}
        <div className="mt-8 flex justify-center lg:hidden">
          <Link
            href="/shop"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#18352B] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-rose-500"
          >
            View All Products
            <ArrowRight
              size={17}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}