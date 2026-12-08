import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 48 48"
    fill="none"
    className={className}
  >
    <circle cx="24" cy="24" r="23" fill="#F1F5E9" />
    <circle cx="24" cy="24" r="20.5" stroke="#166534" strokeWidth="1.2" />
    <g fill="#166534">
      <path d="M24 11.5c-4.5 4.4-4.5 8.2 0 11.2 4.5-3 4.5-6.8 0-11.2Z" />
      <path d="M24 11.5c-4.5 4.4-4.5 8.2 0 11.2 4.5-3 4.5-6.8 0-11.2Z" transform="rotate(90 24 24)" />
      <path d="M24 11.5c-4.5 4.4-4.5 8.2 0 11.2 4.5-3 4.5-6.8 0-11.2Z" transform="rotate(180 24 24)" />
      <path d="M24 11.5c-4.5 4.4-4.5 8.2 0 11.2 4.5-3 4.5-6.8 0-11.2Z" transform="rotate(270 24 24)" />
    </g>
    <circle cx="24" cy="24" r="2.6" fill="#B99A65" />
  </svg>
);
