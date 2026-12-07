import Image from 'next/image';
import { Leaf, ShieldCheck, Truck } from 'lucide-react';
import { HERO_SLIDES } from '@/data/hero';

const TRUST_BADGES = [
  { Icon: Leaf, label: 'Plant-Led Formulas', color: 'text-emerald-300' },
  { Icon: ShieldCheck, label: 'Secure Checkout', color: 'text-rose-300' },
  { Icon: Truck, label: 'Ethiopia-Wide Delivery', color: 'text-amber-300' },
];

export function HeroSection() {
  const slide = HERO_SLIDES[0];

  if (!slide) return null;

  return (
    <section
      aria-label="Lumiere natural skincare"
      className="relative isolate flex min-h-[680px] items-center overflow-hidden bg-[#10251D] text-white lg:min-h-[calc(100svh-5rem)]"
    >
      <div className="absolute inset-0 -z-10">
        <Image
          src={slide.image}
          alt={slide.featuredProduct}
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: slide.imagePosition ?? 'center' }}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071C15]/95 via-[#10251D]/75 to-[#10251D]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071C15]/85 via-transparent to-[#071C15]/25" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-16 text-center sm:px-8 sm:py-20 lg:px-10 lg:text-left">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-200/30 bg-rose-300/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-100 shadow-lg backdrop-blur-xl sm:text-xs">
            <Leaf size={15} className="text-rose-300" aria-hidden="true" />
            {slide.badge}
          </div>

          <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.12] tracking-tight text-[#FFFDF8] sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5.2rem]">
            {slide.headingStart}{' '}
            <span className="italic text-[#F48CA9]">{slide.headingAccent}</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/85 sm:text-base sm:leading-8 lg:mx-0 lg:text-lg">
            {slide.description}
          </p>

          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-4 border-t border-white/20 pt-7 text-[11px] font-medium text-white/85 sm:gap-x-7 sm:text-xs lg:justify-start">
            {TRUST_BADGES.map(({ Icon, label, color }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon size={16} className={color} aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
