// src/lib/site.ts

export type SocialPlatform = 'instagram' | 'facebook' | 'tiktok' | 'x';

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  href: string;
}

interface SiteConfig {
  name: string;
  tagline: string;
  /** Pill shown next to the logo. Set to '' to hide it. */
  badge: string;
  description: string;
  contact: {
    email: string;
    phone: string;
    phoneHref: string;
    address: string;
  };
  /** Where customers send money for Telebirr and bank transfer orders */
  payments: {
    telebirr: { accountName: string; number: string };
    cbe: { bank: string; accountName: string; accountNumber: string };
  };
  socials: SocialLink[];
}

export const SITE: SiteConfig = {
  name: 'LUMIÈRE', // change to 'Glowora' if you prefer the design's brand name
  tagline: 'Natural Skincare',
  badge: 'Recommended',
  description:
    'Elevating natural beauty through organic, eco-friendly luxury skincare and cosmetics.',
  contact: {
    email: 'mengiebewket@gmail.com',
    phone: '0918 410 399',
    phoneHref: 'tel:+251918410399',
    address: 'Addis Ababa, Ethiopia',
  },
  // Where customers send payments for manual transfer orders.
  payments: {
    telebirr: { accountName: 'LUMIÈRE Cosmetics', number: '0911 000 000' },
    cbe: {
      bank: 'Commercial Bank of Ethiopia',
      accountName: 'LUMIÈRE Cosmetics',
      accountNumber: '1000 0000 0000 0',
    },
  },
  // Add official brand profiles when their URLs are provided.
  socials: [],
};

/** Your public web address. Set NEXT_PUBLIC_SITE_URL in .env.local once you have a domain. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';