import { atom } from 'jotai';
import { isEqual } from 'lodash';
import { myBoardsStore } from '@/features/my-boards';
import { myLocalStorage } from '@/shared/lib/local-storage';
import { stagePositionAtom, zoomAtom } from './state';
import type { Position } from '../../types';

export const updateZoom = atom(null, (get, set, zoom: number) => {
	const oldZoom = get(zoomAtom);

	if (zoom !== oldZoom) {
		set(zoomAtom, zoom);

		const boardId = get(myBoardsStore.activeBoardIdAtom);
		const position = get(stagePositionAtom);

		if (boardId) {
			myLocalStorage.setItem({
				key: myLocalStorage.getKey([myLocalStorage.keys.Stage, boardId]),
				item: { zoom, position },
			});
		}
	}
});

export const updatePosition = atom(
	null,
	(get, set, position: Position | ((position: Position) => Position)) => {
		const oldPosition = get(stagePositionAtom);
		const newPosition = typeof position === 'function' ? position(oldPosition) : position;

		if (!isEqual(oldPosition, newPosition)) {
			set(stagePositionAtom, newPosition);

			const boardId = get(myBoardsStore.activeBoardIdAtom);
			const zoom = get(zoomAtom);

			if (boardId) {
				myLocalStorage.setItem({
					key: myLocalStorage.getKey([myLocalStorage.keys.Stage, boardId]),
					item: { zoom, position: newPosition },
				});
			}
		}
	}
);
