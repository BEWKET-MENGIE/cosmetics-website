// src/components/layout/Footer.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, MapPin, Phone } from 'lucide-react';
import { LEGAL_PAGES } from '@/data/legal';
import { SITE } from '@/lib/site';
import { CopyrightYear } from './CopyrightYear';
import { BrandMark } from './BrandMark';
import { SocialLinks } from './SocialLinks';

const QUICK_LINKS = [
  { href: '/shop', label: 'Shop All' },
  { href: '/category', label: 'Categories' },
  { href: '/choose', label: 'Why Choose Us' },
  { href: '/news', label: 'Journal' },
  { href: '/testimonial', label: 'Reviews' },
  { href: '/contact', label: 'Contact Us' },
];

const SUPPORT_LINKS = LEGAL_PAGES.map((page) => ({
  href: `/legal/${page.slug}`,
  label: page.title,
}));

const LINK_CLASS =
  'transition-colors hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300';
const HEADING_CLASS = 'mb-4 text-sm font-semibold uppercase tracking-wider text-white';

export const Footer: React.FC = () => {
  const pathname = usePathname();
  const { email, phone, phoneHref, address } = SITE.contact;
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <footer className="bg-[#123B5D] pb-8 pt-16 text-slate-100">
      <div className="mx-auto mb-12 grid max-w-7xl grid-cols-1 gap-10 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div className="space-y-5">
          <Link href="/" className="group inline-flex items-center gap-3">
            <BrandMark className="h-11 w-11 transition-transform group-hover:scale-105" />
            <span className="font-serif text-2xl font-bold tracking-wide text-white">{SITE.name}</span>
          </Link>
          <p className="text-sm leading-relaxed text-slate-300">{SITE.description}</p>
          <SocialLinks />
        </div>

        {/* Quick links */}
        <nav aria-label="Quick links">
          <h3 className={HEADING_CLASS}>Quick Links</h3>
          <ul className="space-y-2 text-sm">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={`${LINK_CLASS} ${isActive(link.href) ? 'text-emerald-300' : 'text-slate-200'}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Customer support */}
        <nav aria-label="Customer support">
          <h3 className={HEADING_CLASS}>Customer Support</h3>
          <ul className="space-y-2 text-sm">
            {SUPPORT_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={`${LINK_CLASS} ${isActive(link.href) ? 'text-emerald-300' : 'text-slate-200'}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact details */}
        <div>
          <h3 className={HEADING_CLASS}>Get in Touch</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Mail size={16} className="shrink-0 text-emerald-300" aria-hidden="true" />
              <a href={`mailto:${email}`} className={`${LINK_CLASS} text-slate-200`}>
                {email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={16} className="shrink-0 text-emerald-300" aria-hidden="true" />
              <a href={phoneHref} className={`${LINK_CLASS} text-slate-200`}>
                {phone}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} className="shrink-0 text-emerald-300" aria-hidden="true" />
              <span className="text-slate-200">{address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 pt-8 text-xs text-slate-300 sm:flex-row sm:px-6 lg:px-8">
        <p>
          © <CopyrightYear /> {SITE.name} Cosmetics. All rights reserved.
        </p>
        <p>Secure shopping • Ethiopia-wide delivery</p>
      </div>
    </footer>
  );
};