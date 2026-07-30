import { atom } from 'jotai';
import type { Node } from '../types';
import type { Rect, SelectionRect } from '@/features/canvas/types';

export const nodesAtom = atom<Node[]>([]);
export const copiedNodesAtom = atom<Node[]>([]);

export const isTransformerAtom = atom<boolean>(false);
export const transformerRectAtom = atom<Rect | null>(null);
export const transformativeNodesSizeAtom = atom<{ width: number; height: number } | null>(null);

export const transformativeNodeIdsAtom = atom(new Set<string>());
export const isNodesTransformatingAtom = atom<boolean>(false);
export const isNodesDraggingAtom = atom<boolean>(false);

export const selectionRectAtom = atom<SelectionRect | null>(null);
export const isCreatingFromSelectionAtom = atom<boolean>(false);

