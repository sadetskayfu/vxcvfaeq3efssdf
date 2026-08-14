import { atom } from 'jotai';
import type { Node } from '../types';

export const nodesAtom = atom<Node[]>([]);
export const copiedNodesAtom = atom<Node[]>([]);

export const transformativeNodeIdsAtom = atom(new Set<string>());
export const isNodesTransformatingAtom = atom<boolean>(false);
export const isNodesDraggingAtom = atom<boolean>(false);


