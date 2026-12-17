import { atom } from 'jotai';
import type { Dimensions, Rect } from '../../types';

export const isTransformerAtom = atom<boolean>(false);
export const isNodesTransformingAtom = atom<boolean>(false);
export const isNodesDraggingAtom = atom<boolean>(false);
export const nodeIdsWhileTransformingAtom = atom(new Set<string>());
export const nodeIdsWhileDraggingAtom = atom(new Set<string>());
export const transformerRectAtom = atom<Rect | null>(null);
export const transformerDimensionsAtom = atom<Dimensions | null>(null);
export const transformerRotationAtom = atom<number | null>(null);
export const dropTargetIdAtom = atom<string | null>(null);
