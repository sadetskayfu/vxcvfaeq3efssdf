import * as React from 'react';
import { useSetAtom, useStore } from 'jotai';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { useBoardContext } from '../../board-context';
import { getPointerPressure, type FreehandStroke, type Point } from '../../modules/freehand';
import { boardStore } from '../../store/board';
import { drawingStore } from '../../store/drawing';
import { drawingPresetsStore } from '../../store/drawing-presets';
import { nodeCreationStore } from '../../store/node-creation';
import { getWorldPoint } from './get-world-point';
import type Konva from 'konva';

type RawPoint = Point & {
	/** Давление пера; `null` — мышь или тачпад. */
	pressure: number | null;
};

type Stroke = {
	pointerId: number;
	/** Сырые точки: одна на событие указателя, как у excalidraw. */
	points: RawPoint[];
};

export type PenPreview = {
	shapeRef: React.RefObject<Konva.Shape | null>;
	/** Штрих, который рисуется сейчас, или null. */
	getStroke(): FreehandStroke | null;
};

/**
 * Ручка как в excalidraw: сырые точки (одна на pointermove, повтор отбрасывается) копятся в ref,
 * превью рисует perfect-freehand без записи в стор, на отпускании те же точки становятся узлом
 * `drawnLine`. Нажим мыши имитирует сам perfect-freehand (`simulatePressure`), у пера — настоящий.
 * Escape отменяет штрих.
 */
export function usePen() {
	const store = useStore();
	const createDrawnLine = useSetAtom(nodeCreationStore.createDrawnLine);
	const setIsDrawing = useSetAtom(drawingStore.isDrawingAtom);

	const { stageRef } = useBoardContext();

	const strokeRef = React.useRef<Stroke | null>(null);
	const shapeRef = React.useRef<Konva.Shape>(null);

	const redraw = () => shapeRef.current?.getLayer()?.batchDraw();

	const addSample = (event: PointerEvent) => {
		const stroke = strokeRef.current;
		const stage = stageRef.current;

		if (!stroke || !stage) {
			return;
		}

		const point = getWorldPoint(stage, event);
		const last = stroke.points[stroke.points.length - 1];

		if (last && last.x === point.x && last.y === point.y) {
			return;
		}

		stroke.points.push({ ...point, pressure: getPointerPressure(event) });
	};

	/** Как штрих будет выглядеть узлом: те же правила, что в `createDrawnLine`, но без замыкания. */
	const toFreehandStroke = (stroke: Stroke): FreehandStroke => {
		const preset = store.get(drawingPresetsStore.getActiveDrawingPreset);
		const hasPenPressure = stroke.points.some(point => point.pressure !== null);

		return {
			points: stroke.points,
			pressures: stroke.points.map(point => point.pressure ?? 0.5),
			size: preset.strokeSize,
			pressure: !preset.pressure ? 'constant' : hasPenPressure ? 'pen' : 'simulated',
		};
	};

	const stop = useStableCallback(() => {
		strokeRef.current = null;
		setIsDrawing(false);
		document.removeEventListener('pointermove', handlePointerMove);
		document.removeEventListener('pointerup', handlePointerUp);
		document.removeEventListener('pointercancel', handlePointerCancel);
		document.removeEventListener('keydown', handleKeyDown, { capture: true });
		redraw();
	});

	const handlePointerMove = useStableCallback((event: PointerEvent) => {
		if (strokeRef.current?.pointerId !== event.pointerId) {
			return;
		}

		addSample(event);
		redraw();
	});

	const handlePointerUp = useStableCallback((event: PointerEvent) => {
		const stroke = strokeRef.current;

		if (stroke?.pointerId !== event.pointerId) {
			return;
		}

		addSample(event);

		const points = stroke.points;

		stop();
		createDrawnLine(points);
	});

	const handlePointerCancel = useStableCallback((event: PointerEvent) => {
		if (strokeRef.current?.pointerId === event.pointerId) {
			stop();
		}
	});

	const handleKeyDown = useStableCallback((event: KeyboardEvent) => {
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			stop();
		}
	});

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		const stage = stageRef.current;

		if (
			!stage ||
			event.evt.button !== 0 ||
			strokeRef.current ||
			store.get(boardStore.boardModeAtom) !== 'drawing' ||
			store.get(drawingStore.drawingToolAtom) !== 'pen'
		) {
			return;
		}

		strokeRef.current = {
			pointerId: event.evt.pointerId,
			points: [{ ...getWorldPoint(stage, event.evt), pressure: getPointerPressure(event.evt) }],
		};
		setIsDrawing(true);

		document.addEventListener('pointermove', handlePointerMove);
		document.addEventListener('pointerup', handlePointerUp);
		document.addEventListener('pointercancel', handlePointerCancel);
		document.addEventListener('keydown', handleKeyDown, { capture: true });
		redraw();
	});

	// смена режима или инструмента посреди штриха его отменяет
	React.useEffect(
		() =>
			store.sub(drawingStore.drawingToolAtom, () => {
				if (strokeRef.current) {
					stop();
				}
			}),
		[store, stop]
	);
	React.useEffect(
		() =>
			store.sub(boardStore.boardModeAtom, () => {
				if (strokeRef.current) {
					stop();
				}
			}),
		[store, stop]
	);
	React.useEffect(() => stop, [stop]);

	const preview: PenPreview = React.useMemo(
		() => ({
			shapeRef,
			getStroke: () => (strokeRef.current ? toFreehandStroke(strokeRef.current) : null),
		}),
		[]
	);

	return { handlePenPointerDown: handlePointerDown, penPreview: preview };
}
