import { atom } from 'jotai';
import type { MyNode } from '../../model/nodes';

export const historyAtom = atom<MyNode[][]>([[]]);
export const historyIndexAtom = atom<number>(0);
