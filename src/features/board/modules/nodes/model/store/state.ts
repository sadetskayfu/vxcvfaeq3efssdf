import { atom } from 'jotai';
import type { Node } from '../types';
import type { Rect } from '@/features/board/types';

export const nodesAtom = atom<Node[]>([]);
export const nodeRectsAtom = atom<Record<string, Rect>>({});
export const copiedNodesAtom = atom<Node[]>([]);
export const copiedNodeRectsAtom = atom<Rect[]>([])
export const editableNodeIdAtom = atom<string | null>(null);

export const transformativeNodeIdsAtom = atom(new Set<string>());
export const isNodesTransformatingAtom = atom<boolean>(false);
export const isNodesDraggingAtom = atom<boolean>(false);


