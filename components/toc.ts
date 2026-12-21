// The current page's sections, shared between the page and the sidebar.
'use client';
import { useSyncExternalStore } from 'react';

export type TocItem = { id: string; label: string };
let items: TocItem[] = []; const subs = new Set<() => void>();
export function setToc(next: TocItem[]) { items = next; subs.forEach(f => f()); }
const EMPTY: TocItem[] = [];
export function useToc() { return useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, () => items, () => EMPTY); }
