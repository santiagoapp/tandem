'use client';
import { useEffect } from 'react';
import { setToc, type TocItem } from './toc';

// Tells the sidebar which sections the current page has.
export default function SetToc({ items }: { items: TocItem[] }) { useEffect(() => { setToc(items); return () => setToc([]); }, [items]); return null; }
