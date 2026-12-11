// src/components/admin/LocalTime.tsx
'use client';

import React, { useEffect, useState } from 'react';

/** Shows a date and time in the visitor's own time zone. It fills in after the page loads, so nothing mismatches. */
export const LocalTime: React.FC<{ iso: string }> = ({ iso }) => {
  const [text, setText] = useState('');

  useEffect(() => {
    setText(new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }));
  }, [iso]);

  return <time dateTime={iso}>{text}</time>;
};