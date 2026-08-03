import { atom } from 'jotai';
import type { Node } from '../types';
import type { SelectionRect } from '@/features/board/types';

export const nodesAtom = atom<Node[]>([]);
export const copiedNodesAtom = atom<Node[]>([]);

export const transformativeNodeIdsAtom = atom(new Set<string>());
export const isNodesTransformatingAtom = atom<boolean>(false);
export const isNodesDraggingAtom = atom<boolean>(false);

export const selectionRectAtom = atom<SelectionRect | null>(null);
export const isCreatingFromSelectionAtom = atom<boolean>(false);

