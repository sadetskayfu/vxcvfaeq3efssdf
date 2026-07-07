import { atom } from 'jotai';
import type { Node } from '../types';
import type { SelectionRect } from '@/features/canvas/types';

export const nodesAtom = atom<Node[]>([]);
export const copiedNodesAtom = atom<Node[]>([]);
export const selectionRectAtom = atom<SelectionRect | null>(null);
export const isCreatingFromSelectionAtom = atom<boolean>(false);
