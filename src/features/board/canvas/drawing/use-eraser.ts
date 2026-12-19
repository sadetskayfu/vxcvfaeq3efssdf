import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { boardStore } from '../../store/board';
import { drawingStore } from '../../store/drawing';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { getEraseHits } from './get-erase-hits';
import { getWorldPoint } from './get-world-point';
import type { Point } from '../../types';
import type Konva from 'konva';

/** Насколько бледнеют узлы, которые сотрутся на отпускании */
const PENDING_OPACITY_FACTOR = 0.2;
/** Сколько живёт точка следа */
export const ERASER_TRAIL_DECAY_MS = 200;

export type TrailPoint = Point & { time: number };

export type EraserTrailController = {
	shapeRef: React.RefObject<Konva.Shape | null>;
	/** Живые точки следа (старые отбрасываются). */
	getTrail(): readonly TrailPoint[];
};

export function useEraser() {
	const store = useStore();
	const setIsErasing = useSetAtom(drawingStore.isErasingAtom);
	const deleteNodes = useSetAtom(nodesStore.deleteNodes);

	const { stageRef, nodeRefs } = useBoardContext();

	const gestureRef = React.useRef<{ pointerId: number; last: Point } | null>(null);
	/** id → исходная прозрачность узла Konva, пока он ждёт удаления. */
	const pendingRef = React.useRef(new Map<string, number>());
	const trailRef = React.useRef<TrailPoint[]>([]);
	const trailShapeRef = React.useRef<Konva.Shape>(null);
	const frameRef = React.useRef<number | null>(null);

	// --- след -------------------------------------------------------------------------------------

	const animateTrail = useStableCallback(() => {
		frameRef.current = null;

		const now = performance.now();

		trailRef.current = trailRef.current.filter(point => now - point.time < ERASER_TRAIL_DECAY_MS);
		trailShapeRef.current?.getLayer()?.batchDraw();

		if (gestureRef.current || trailRef.current.length > 0) {
			frameRef.current = requestAnimationFrame(animateTrail);
		}
	});

	const startTrailAnimation = () => {
		if (frameRef.current === null) {
			frameRef.current = requestAnimationFrame(animateTrail);
		}
	};

	// --- ожидающие удаления -----------------------------------------------------------------------

	const markPending = (id: string) => {
		if (pendingRef.current.has(id)) {
			return;
		}

		const node = nodeRefs.current.get(id);
		const opacity = node?.opacity() ?? 1;

		pendingRef.current.set(id, opacity);
		node?.opacity(opacity * PENDING_OPACITY_FACTOR);
	};

	const restorePending = (id: string) => {
		const opacity = pendingRef.current.get(id);

		if (opacity === undefined) {
			return;
		}

		pendingRef.current.delete(id);
		nodeRefs.current.get(id)?.opacity(opacity);
	};

	const restoreAll = () => {
		[...pendingRef.current.keys()].forEach(restorePending);
	};

	// --- жест -------------------------------------------------------------------------------------

	const eraseAlong = (to: Point, restore: boolean) => {
		const gesture = gestureRef.current;

		if (!gesture) {
			return;
		}

		const pendingIds = new Set(pendingRef.current.keys());
		const hits = getEraseHits(store.get(nodesStore.nodeTreeAtom), gesture.last, to, {
			zoom: store.get(stageStore.zoomAtom),
			onlyDrawn: store.get(drawingStore.eraseOnlyDrawnAtom),
			// стирание не перепроверяет уже задетые, возврат с Alt проверяет только их
			...(restore ? { only: pendingIds } : { skip: pendingIds }),
		});

		hits.forEach(id => (restore ? restorePending(id) : markPending(id)));
		gesture.last = to;
		trailRef.current.push({ ...to, time: performance.now() });
	};

	const stop = useStableCallback(() => {
		gestureRef.current = null;
		setIsErasing(false);
		document.removeEventListener('pointermove', handlePointerMove);
		document.removeEventListener('pointerup', handlePointerUp);
		document.removeEventListener('pointercancel', handlePointerCancel);
		document.removeEventListener('keydown', handleKeyDown, { capture: true });
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		const stage = stageRef.current;

		if (!stage || gestureRef.current?.pointerId !== event.pointerId) {
			return;
		}

		// Один отрезок на событие, как у excalidraw: промежуточные coalesced-точки почти не меняют
		// результат, а проверку умножают в разы.
		eraseAlong(getWorldPoint(stage, event), event.altKey);
	});

	const handlePointerUp = useStableCallback((event: PointerEvent) => {
		if (gestureRef.current?.pointerId !== event.pointerId) {
			return;
		}

		const ids = new Set(pendingRef.current.keys());

		// узлы удаляются, восстанавливать им прозрачность не нужно
		pendingRef.current.clear();
		stop();

		if (ids.size > 0) {
			deleteNodes(ids);
		}
	});

	const cancel = useStableCallback(() => {
		restoreAll();
		stop();
	});

	const handlePointerCancel = useStableCallback((event: PointerEvent) => {
		if (gestureRef.current?.pointerId === event.pointerId) {
			cancel();
		}
	});

	const handleKeyDown = useStableCallback((event: KeyboardEvent) => {
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			cancel();
		}
	});

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		const stage = stageRef.current;

		if (
			!stage ||
			event.evt.button !== 0 ||
			gestureRef.current ||
			store.get(boardStore.boardModeAtom) !== 'drawing' ||
			store.get(drawingStore.drawingToolAtom) !== 'eraser'
		) {
			return;
		}

		const point = getWorldPoint(stage, event.evt);

		gestureRef.current = { pointerId: event.evt.pointerId, last: point };
		setIsErasing(true);
		// нажатие без движения тоже стирает то, что под ним
		eraseAlong(point, event.evt.altKey);
		startTrailAnimation();

		document.addEventListener('pointermove', handlePointerMove);
		document.addEventListener('pointerup', handlePointerUp);
		document.addEventListener('pointercancel', handlePointerCancel);
		document.addEventListener('keydown', handleKeyDown, { capture: true });
	});

	// смена режима или инструмента посреди жеста его отменяет
	React.useEffect(
		() =>
			store.sub(drawingStore.drawingToolAtom, () => {
				if (gestureRef.current) {
					cancel();
				}
			}),
		[store, cancel]
	);
	React.useEffect(
		() =>
			store.sub(boardStore.boardModeAtom, () => {
				if (gestureRef.current) {
					cancel();
				}
			}),
		[store, cancel]
	);
	React.useEffect(
		() => () => {
			cancel();

			if (frameRef.current !== null) {
				cancelAnimationFrame(frameRef.current);
			}
		},
		[cancel]
	);

	const trail: EraserTrailController = React.useMemo(
		() => ({ shapeRef: trailShapeRef, getTrail: () => trailRef.current }),
		[]
	);

	return { handleEraserPointerDown: handlePointerDown, eraserTrail: trail };
}
