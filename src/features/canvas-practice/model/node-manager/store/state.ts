import { atom } from 'jotai';
import type { Node } from '../types';

export const nodesAtom = atom<Node[]>([]);
export const copiedNodesAtom = atom<Node[]>([]);
export const creationRectAtom = atom<{ x1: number; x2: number; y1: number; y2: number } | null>(
	null
);
export const isCreationAtom = atom<boolean>(false);
