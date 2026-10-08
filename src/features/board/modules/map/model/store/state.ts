import { atom } from 'jotai';
import type { Rect } from '@/features/board/types';

/**
 * Bounding box of every mounted node, in board (world) coordinates.
 * Filled by `useContentBounds` on every change of the node list.
 */
export const nodeRectsAtom = atom<Record<string, Rect>>({});
