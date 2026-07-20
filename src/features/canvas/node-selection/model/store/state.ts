import { atom } from 'jotai';
import type { SelectionRect } from '@/features/canvas/types';

export const selectedNodeIdsAtom = atom(new Set<string>());
export const candidateNodeIdsAtom = atom(new Set<string>());
export const selectionRectAtom = atom<SelectionRect | null>(null);
export const isSelectionAtom = atom<boolean>(false);
