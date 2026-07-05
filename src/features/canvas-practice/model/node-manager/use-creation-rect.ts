import * as React from 'react';
import { useAtom } from 'jotai';
import Konva from 'konva';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { hasMinDragDistance } from '../../helpers/has-min-drage-distance';
import { boardStore } from '../board';
import { nodeManagerStore } from '../node-manager';

export function useCreationRect() {
	const isCreationRef = React.useRef<boolean>(false);
	const [isRealCreation, setIsRealCreation] = useAtom(nodeManagerStore.isCreationAtom);
	const [creationRect, setCreationRect] = useAtom(nodeManagerStore.creationRectAtom);
	const [mode] = useAtom(boardStore.modeAtom);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (
			event.target !== event.target.getStage() ||
			mode === 'idle' ||
			mode === 'selection' ||
			event.evt.button !== 0
		) {
			return;
		}

		const position = event.target.getStage().getRelativePointerPosition();

		if (position) {
			isCreationRef.current = true;
			setCreationRect({
				x1: position.x,
				x2: position.x,
				y1: position.y,
				y2: position.y,
			});
		}
	});

	const handlePointerMove = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		if (!isCreationRef.current || !creationRect) {
			return;
		}

		const position = event.target.getStage()?.getRelativePointerPosition();

		if (!position) {
			return;
		}

		if (!isRealCreation) {
			if (
				hasMinDragDistance(
					{ x: creationRect.x1, y: creationRect.y1 },
					{ x: position.x, y: position.y }
				)
			) {
				setCreationRect({ ...creationRect, x2: position.x, y2: position.y });
				setIsRealCreation(true);
			}

			return;
		}

		setCreationRect({ ...creationRect, x2: position.x, y2: position.y });
	});

	const handlePointerUp = useStableCallback(() => {
		if (!isCreationRef.current) {
			return;
		}

		isCreationRef.current = false;
		setIsRealCreation(false);
	});

	React.useEffect(() => {
			document.addEventListener('pointerup', handlePointerUp);

			return () => {
				document.removeEventListener('pointerup', handlePointerUp);
			};
	}, [handlePointerUp]);

	return {
		handleCreationRectPointerDown: handlePointerDown,
		handleCreationRectPointerMove: handlePointerMove,
	};
}
