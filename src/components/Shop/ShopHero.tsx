// src/components/Shop/ShopHero.tsx
import React from 'react';
import { Sparkles } from 'lucide-react';

export const ShopHero: React.FC = () => {
  return (
    <header className="mb-6 flex flex-col gap-2 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-700">
          <Sparkles size={12} aria-hidden="true" /> Full Collection
        </span>
        <h1 className="mt-2 font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Luxury Cosmetics
        </h1>
      </div>
      <p className="max-w-md text-xs leading-relaxed text-slate-600 sm:text-right sm:text-sm">
        Organic skincare, nourishing lip treatments, and radiant makeup essentials.
      </p>
    </header>
  );
};