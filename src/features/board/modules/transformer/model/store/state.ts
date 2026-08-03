import { atom } from 'jotai';
import type { Rect } from '@/features/board/types';

export const isTransformerAtom = atom<boolean>(false);
export const transformerRectAtom = atom<Rect | null>(null);
export const transformerNodesSizeAtom = atom<{ width: number; height: number } | null>(null);
export const transformerRotationAtom = atom<number | null>(null);
