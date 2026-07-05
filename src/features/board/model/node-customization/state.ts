import { atom } from 'jotai';

export const nodeIdInEditAtom = atom<string | null>(null);
export const lastOperationNodeIds = atom<Set<string>>(new Set([]));
