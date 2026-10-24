import { atom } from 'jotai';
import {
	isFigureCreationFromRectAtom,
	isLineCreationFromRectAtom,
	isTextCreationFromRectAtom,
} from './state';

export const isNodeCreationFromRect = atom(get => {
	const isFigureCreationFromRect = get(isFigureCreationFromRectAtom);
	const isLineCreationFromRect = get(isLineCreationFromRectAtom);
	const isTextCreationFromRect = get(isTextCreationFromRectAtom);

	return isFigureCreationFromRect || isLineCreationFromRect || isTextCreationFromRect;
});
