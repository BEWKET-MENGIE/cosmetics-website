import { getProductUsageInstructions } from '@/lib/productUsage';

interface ProductUsageGuideProps {
  products: { name: string; category?: string }[];
  compact?: boolean;
}

export function ProductUsageGuide({ products, compact = false }: ProductUsageGuideProps) {
  if (products.length === 0) return null;

  return (
    <section
      aria-label="How to use your products"
      className={`rounded-2xl border border-emerald-100 bg-emerald-50/70 ${
        compact ? 'p-4' : 'p-6'
      }`}
    >
      <h2 className="font-serif text-lg font-bold text-slate-900">
        {compact ? 'How to use' : 'How to use your products'}
      </h2>
      <ul className="mt-4 space-y-4">
        {products.map((product) => (
          <li key={`${product.name}-${product.category ?? ''}`}>
            <h3 className="text-sm font-semibold text-slate-800">{product.name}</h3>
            <ul className="mt-1 list-inside list-disc space-y-1 text-sm leading-6 text-slate-600">
              {getProductUsageInstructions(product.name, product.category).map((instruction) => (
                <li key={instruction}>{instruction}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-5 text-slate-500">
        Follow the product label if its directions differ. Stop use if irritation occurs.
      </p>
    </section>
  );
}
