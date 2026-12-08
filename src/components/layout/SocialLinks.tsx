// src/components/layout/SocialLinks.tsx
import React from 'react';
import { FaFacebookF, FaInstagram, FaTiktok, FaXTwitter } from 'react-icons/fa6';
import { SITE } from '@/lib/site';
import type { SocialPlatform } from '@/lib/site';

const ICONS: Record<SocialPlatform, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  instagram: FaInstagram,
  facebook: FaFacebookF,
  tiktok: FaTiktok,
  x: FaXTwitter,
};

export const SocialLinks: React.FC = () => {
  if (SITE.socials.length === 0) return null;

  return (
    <ul className="flex items-center gap-3">
      {SITE.socials.map(({ platform, label, href }) => (
        <li key={platform}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-neutral-200 transition-colors hover:bg-emerald-500 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            {React.createElement(ICONS[platform], { className: 'h-4 w-4', 'aria-hidden': true })}
          </a>
        </li>
      ))}
    </ul>
  );
};