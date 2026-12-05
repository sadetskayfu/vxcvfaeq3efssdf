import { atom } from 'jotai';

export const nodeIdsWhileDraggingAtom = atom(new Set<string>());
export const isNodesDraggingAtom = atom<boolean>(false);
export const dropTargetIdAtom = atom<string | null>(null);
