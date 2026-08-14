import { atom } from 'jotai';
import { isLineCreationAtom, isShapeCreationAtom, isTextCreationAtom } from './state';

export const isNodeCreation = atom(get => {
	const isShapeCreation = get(isShapeCreationAtom);
	const isLineCreation = get(isLineCreationAtom);
	const isTextCreation = get(isTextCreationAtom);

	return isShapeCreation || isLineCreation || isTextCreation;
});
