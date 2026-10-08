import { atom } from 'jotai';
import { areNodeRectsEqual } from '../helpers';
import { nodeRectsAtom } from './state';
import type { Rect } from '@/features/board/types';

export const setNodeRects = atom(null, (get, set, rects: Record<string, Rect>) => {
	if (areNodeRectsEqual(get(nodeRectsAtom), rects)) {
		return;
	}

	set(nodeRectsAtom, rects);
});
