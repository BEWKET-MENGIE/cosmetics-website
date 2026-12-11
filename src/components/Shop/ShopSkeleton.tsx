// src/components/Shop/ShopSkeleton.tsx
import React from 'react';

/** Placeholder shown while the catalog reads the URL. */
export const ShopSkeleton: React.FC = () => {
  return (
    <div aria-busy="true" aria-label="Loading products" className="animate-pulse">
      <div className="mb-4 h-14 rounded-xl bg-slate-200/70" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-80 rounded-2xl bg-slate-200/70" />
        ))}
      </div>
    </div>
  );
};