import * as React from 'react';
import { EMPTY_OBJECT, isLeftClick } from '../utils';

type Position = {
	x: number;
	y: number;
};

type Params = {
	onPointerDown?: (event: useDrag.DragEvent) => void;
	onDragStart?: (event: useDrag.DragEvent) => void;
	onDragMove?: (event: useDrag.DragData) => void;
	onDragEnd?: (event: useDrag.DragData) => void;
	onDragCancel?: () => void
};

function hasMinDragDistance(startPos: Position, currentPos: Position) {
	const diffX = currentPos.x - startPos.x;
	const diffY = currentPos.y - startPos.y;
	const squaredDistance = diffX * diffX + diffY * diffY;
	const threshold = 5;
	const squaredThreshold = threshold * threshold;

	return squaredDistance > squaredThreshold;
}

export function useDrag({
	onPointerDown,
	onDragStart,
	onDragMove,
	onDragEnd,
	onDragCancel
}: Params | undefined = EMPTY_OBJECT) {
	const [hasPointerDown, setHasPointerDown] = React.useState<boolean>(false);
	const [isDragging, setIsDragging] = React.useState<boolean>(false);
	const startPositionRef = React.useRef<Position | null>(null);

	const dragStart = React.useCallback(
		(event: useDrag.DragEvent) => {
			if (!isLeftClick(event)) {
				return
			}

			onPointerDown?.(event);

			startPositionRef.current = { x: event.clientX, y: event.clientY };
			setHasPointerDown(true);
		},
		[onPointerDown]
	);

	const dragMove = React.useCallback(
		(event: useDrag.DragEvent) => {
			if (!hasPointerDown) {
				return;
			}

			const startPosition = startPositionRef.current;

			if (!startPosition) {
				return;
			}

			const currentPosition: Position = { x: event.clientX, y: event.clientY };

			if (!isDragging) {
				if (hasMinDragDistance(startPosition, currentPosition)) {
					startPositionRef.current = currentPosition;
					setIsDragging(true);
					onDragStart?.(event);
					console.log('drag start');
				}

				return;
			}

			const diffX = startPosition.x - currentPosition.x;
			const diffY = startPosition.y - currentPosition.y;

			onDragMove?.({ ...event, offset: { x: diffX, y: diffY }, currentPosition: currentPosition });
		},
		[onDragStart, onDragMove, isDragging, hasPointerDown]
	);

	const dragEnd = React.useCallback(
		(event: useDrag.DragEvent) => {
			if (!hasPointerDown) {
				return;
			}

			const startPosition = startPositionRef.current;

			if (!startPosition) {
				return;
			}

			const currentPosition: Position = { x: event.clientX, y: event.clientY };
			const diffX = startPosition.x - currentPosition.x;
			const diffY = startPosition.y - currentPosition.y;

			onDragEnd?.({ ...event, offset: { x: diffX, y: diffY }, currentPosition: currentPosition });

			startPositionRef.current = null;
			setIsDragging(false);
			setHasPointerDown(false);
		},
		[onDragEnd, hasPointerDown]
	);

	const dragCancel = React.useCallback(() => {
		startPositionRef.current = null;
		setIsDragging(false);
		setHasPointerDown(false);

		onDragCancel?.()
	}, [onDragCancel]);

	React.useEffect(() => {
		if (hasPointerDown) {
			const onCancel = (event: KeyboardEvent) => {
				console.log('escape')
				if (event.key === 'Escape') {
					event.stopPropagation();
					event.preventDefault();

					dragCancel()
				}
			};

			document.addEventListener('keydown', onCancel);

			return () => {
				document.removeEventListener('keydown', onCancel);
			};
		}
	}, [hasPointerDown, dragCancel]);

	return { dragStart, dragMove, dragEnd, dragCancel, hasPointerDown, isDragging };
}

export namespace useDrag {
	export type DragEvent = {
		clientX: number;
		clientY: number;
		button: number
	};

	export type DragData = DragEvent & {
		currentPosition: Position;
		offset: Position;
	};
}
