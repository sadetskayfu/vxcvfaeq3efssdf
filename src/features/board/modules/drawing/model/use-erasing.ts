import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useBoardContext } from '@/features/board/board-context';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodesStore } from '../../nodes';
import { zoomStore } from '../../zoom';
import { discretizeSplineSegment } from './helpers/discretize-spline-segment';
import { rectsIntersect } from './helpers/rects-intersect';
import { drawingStore } from './store';

export function useErasing() {
	const mode = useAtomValue(boardStore.modeAtom);
	const subMode = useAtomValue(boardStore.drawingSubModeAtom)
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const drawnLineNodes = useAtomValue(nodesStore.getDrawnLineNodes);
	const [isErasing, setIsErasing] = useAtom(drawingStore.isErasingAtom);
	const [trailPoints, setTrailPoints] = useAtom(drawingStore.eraserTrailPointsAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);

	const animationFrameRef = React.useRef<number | null>(null);

	const isEraser = mode === 'drawing' && subMode === 'eraser'

	const { stageRef, nodeRefs } = useBoardContext();

	const updateTrail = React.useCallback(() => {
		const now = performance.now();

		setTrailPoints(prev => {
			return prev.filter(point => now - point.time < 80);
		});
	}, []);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		const stage = stageRef.current

		if (event.evt.button !== 0 || !isEraser || !stage) {
			return;
		}

		setIsErasing(true);
	});

	const handlePointerMove = useStableCallback(() => {
		if (!isErasing) {
			return;
		}

		const position = stageRef.current?.getPointerPosition();

		if (!position) {
			return;
		}

		setTrailPoints(prev => [...prev, { x: position.x, y: position.y, time: performance.now() }]);

		if (drawnLineNodes.length === 0) {
			return;
		}

		const nodeIdsToDelete: Set<string> = new Set();

		const trailStartPoint =
			trailPoints[trailPoints.length - 2] ?? trailPoints[trailPoints.length - 1] ?? position;
		const trailEndPoint = position;

		for (const node of drawnLineNodes) {
			const nodeRef = nodeRefs.current.get(node.id);

			if (!nodeRef) {
				continue;
			}

			const eraserRadius = (node.strokeWidth + 1 / zoom) / 2;
			const trailRect = {
				x1: Math.min(trailStartPoint.x, trailEndPoint.x) - eraserRadius,
				y1: Math.min(trailStartPoint.y, trailEndPoint.y) - eraserRadius,
				x2: Math.max(trailStartPoint.x, trailEndPoint.x) + eraserRadius,
				y2: Math.max(trailStartPoint.y, trailEndPoint.y) + eraserRadius,
			};

			// Проверяем пересечение с нодой
			const nodeRect = nodeRef.getClientRect();

			console.log(trailRect);
			if (
				!rectsIntersect(trailRect, {
					x1: nodeRect.x,
					x2: nodeRect.x + nodeRect.width,
					y1: nodeRect.y,
					y2: nodeRect.y + nodeRect.height,
				})
			) {
				continue;
			}

			console.log('Erasing: node intersected');

			const transform = nodeRef.getAbsoluteTransform().copy().invert();
			const avgScale = Math.abs(nodeRef.scaleX()) + Math.abs(nodeRef.scaleY()) / 2;
			const localEraserRadius = (node.strokeWidth + 1 / zoom / avgScale) / 2;
			const localTrailStartPoint = transform.point(trailStartPoint);
			const localTrailEndPoint = transform.point(trailEndPoint);
			const localTrailRect = {
				x1: Math.min(localTrailStartPoint.x, localTrailEndPoint.x) - localEraserRadius,
				y1: Math.min(localTrailStartPoint.y, localTrailEndPoint.y) - localEraserRadius,
				x2: Math.max(localTrailStartPoint.x, localTrailEndPoint.x) + localEraserRadius,
				y2: Math.max(localTrailStartPoint.y, localTrailEndPoint.y) + localEraserRadius,
			};

			let nodeDeleted: boolean = false;

			for (const points of node.points) {
				if (nodeDeleted) {
					break;
				}
				for (let i = 0; i < points.length - 2; i += 2) {
					if (nodeDeleted) {
						break;
					}

					const x1 = points[i];
					const y1 = points[i + 1];
					const x2 = points[i + 2];
					const y2 = points[i + 3];

					const pointRect = {
						x1: Math.min(x1, x2),
						y1: Math.min(y1, y2),
						x2: Math.max(x1, x2),
						y2: Math.max(y1, y2),
					};

					if (!rectsIntersect(localTrailRect, pointRect)) {
						continue;
					}

					console.log('Erasing: Rects is intersected');

					const p0x = points[i - 2] ?? x1;
					const p0y = points[i - 1] ?? y1;
					const p3x = points[i + 4] ?? x2;
					const p3y = points[i + 5] ?? y2;

					const densePoints = discretizeSplineSegment(p0x, p0y, x1, y1, x2, y2, p3x, p3y, 0.5);

					for (let i = 0; i < densePoints.length - 2; i += 2) {
						const x = densePoints[i];
						const y = densePoints[i + 1];

						if (
							x > localTrailRect.x1 &&
							x < localTrailRect.x2 &&
							y > localTrailRect.y1 &&
							y < localTrailRect.y2
						) {
							nodeIdsToDelete.add(node.id);
							nodeDeleted = true;
							break;
						}
					}
				}
			}
		}

		if (nodeIdsToDelete.size > 0) {
			updateNodes({
				nodes: prev => prev.filter(node => !nodeIdsToDelete.has(node.id)),
				historyDelay: 200,
				storageDelay: 1000,
			});
		}
	});

	const handlePointerUp = useStableCallback(() => {
		if (isErasing) {
			setIsErasing(false);
			setTrailPoints([]);
		}
	});

	React.useEffect(() => {
		if (!isErasing) {
			return;
		}

		const loop = () => {
			updateTrail();
			animationFrameRef.current = requestAnimationFrame(loop);
		};

		animationFrameRef.current = requestAnimationFrame(loop);

		return () => {
			if (animationFrameRef.current) {
				cancelAnimationFrame(animationFrameRef.current);
				animationFrameRef.current = null;
			}
		};
	}, [isErasing]);

	React.useEffect(() => {
		if (isErasing && !isEraser) {
			setIsErasing(false);
			setTrailPoints([]);
		}
	}, [isEraser, isErasing]);

	React.useEffect(() => {
		if (isErasing) {
			document.addEventListener('pointermove', handlePointerMove);
			document.addEventListener('pointerup', handlePointerUp);

			return () => {
				document.removeEventListener('pointermove', handlePointerMove);
				document.removeEventListener('pointerup', handlePointerUp);
			};
		}
	}, [isErasing, handlePointerMove, handlePointerUp]);

	return { handleErasingPointerDown: handlePointerDown };
}
