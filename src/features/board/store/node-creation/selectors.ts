import { atom } from 'jotai';
import {
	isFigureCreatingFromRectAtom,
	isLineCreatingFromRectAtom,
	isTextCreatingFromRectAtom,
} from './state';

export const isNodeCreatingFromRect = atom(get => {
	const isFigureCreatingFromRect = get(isFigureCreatingFromRectAtom);
	const isLineCreatingFromRect = get(isLineCreatingFromRectAtom);
	const isTextCreatingFromRect = get(isTextCreatingFromRectAtom);

	return isFigureCreatingFromRect || isLineCreatingFromRect || isTextCreatingFromRect;
});
