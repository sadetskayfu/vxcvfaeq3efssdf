import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import Konva from 'konva';
import { useBoardContext } from '@/features/board/board-context';
import { boardStore } from '@/features/board/model';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { nodesStore } from '../../nodes';
import { rectsIntersect } from './helpers/rects-intersect';
import { resamplePolyline } from './helpers/resample-polyline';
import { drawingStore } from './store';

export function usePrecisionErasing() {
	const mode = useAtomValue(boardStore.modeAtom);
	const subMode = useAtomValue(boardStore.drawingSubModeAtom)
	const drawnLineNodes = useAtomValue(nodesStore.getDrawnLineNodes);
	const eraserSize = useAtomValue(drawingStore.eraserSizeAtom);
	const [isErasing, setIsErasing] = useAtom(drawingStore.isPrecisionErasingAtom);
	const [trailPoints, setTrailPoints] = useAtom(drawingStore.eraserTrailPointsAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);

	const animationFrameRef = React.useRef<number | null>(null);

	const { stageRef, nodeRefs } = useBoardContext();

	const isPrecisionEraser = mode === 'drawing' && subMode === 'precision-eraser'

	const updateTrail = React.useCallback(() => {
		const now = performance.now();

		setTrailPoints(prev => {
			return prev.filter(point => now - point.time < 80);
		});
	}, []);

	const handlePointerDown = useStableCallback((event: Konva.KonvaEventObject<PointerEvent>) => {
		const stage = stageRef.current

		if (event.evt.button !== 0 || !isPrecisionEraser || !stage) {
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

		const nodesToUpdate: Map<string, number[][]> = new Map();
		const nodesToDelete: Set<string> = new Set();

		const trailStartPoint =
			trailPoints[trailPoints.length - 2] ?? trailPoints[trailPoints.length - 1] ?? position;
		const trailEndPoint = position;

		for (const node of drawnLineNodes) {
			const nodeRef = nodeRefs.current.get(node.id);

			if (!nodeRef) {
				continue;
			}

			const eraserRadius = (node.strokeWidth + eraserSize) / 2;
			const trailRect = {
				x1: Math.min(trailStartPoint.x, trailEndPoint.x) - eraserRadius,
				y1: Math.min(trailStartPoint.y, trailEndPoint.y) - eraserRadius,
				x2: Math.max(trailStartPoint.x, trailEndPoint.x) + eraserRadius,
				y2: Math.max(trailStartPoint.y, trailEndPoint.y) + eraserRadius,
			};

			// Проверяем пересечение с нодой
			const nodeRect = nodeRef.getClientRect();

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
			const localEraserRadius = (node.strokeWidth + eraserSize / avgScale) / 2;
			const localTrailStartPoint = transform.point(trailStartPoint);
			const localTrailEndPoint = transform.point(trailEndPoint);
			const localTrailRect = {
				x1: Math.min(localTrailStartPoint.x, localTrailEndPoint.x) - localEraserRadius,
				y1: Math.min(localTrailStartPoint.y, localTrailEndPoint.y) - localEraserRadius,
				x2: Math.max(localTrailStartPoint.x, localTrailEndPoint.x) + localEraserRadius,
				y2: Math.max(localTrailStartPoint.y, localTrailEndPoint.y) + localEraserRadius,
			};

			let hasGroupIntersected: boolean = false;
			const newLinePoints: number[][] = [];

			for (const linePoints of node.points) {
				const resampled = resamplePolyline(linePoints, 1);
				const richPoints = resampled.points;
				const segmentIndices = resampled.segmentIndices;

				// Находим ближайшую точку пересечения
				let hasLineIntersected: boolean = false;
				let closestDist: number | null = null;
				let closestIndex: number | null = null;

				for (let i = 0; i < richPoints.length - 2; i += 2) {
					const x = richPoints[i];
					const y = richPoints[i + 1];

					if (
						x > localTrailRect.x1 &&
						x < localTrailRect.x2 &&
						y > localTrailRect.y1 &&
						y < localTrailRect.y2
					) {
						const dist = Math.hypot(x - localTrailEndPoint.x, y - localTrailEndPoint.y);

						if (closestDist === null || (closestDist !== null && dist < closestDist)) {
							closestDist = dist;
							closestIndex = i;
						}

						hasLineIntersected = true;
						hasGroupIntersected = true;
					}
				}

				if (hasLineIntersected && closestDist !== null && closestIndex !== null) {
					let richLine1: number[] | undefined;
					let richLine2: number[] | undefined;
					let cutStartIndex: number | undefined;
					let cutEndIndex: number | undefined;

					const cutX = richPoints[closestIndex];
					const cutY = richPoints[closestIndex + 1];

					for (let i = closestIndex - 2; i >= 0; i -= 2) {
						const dist = Math.hypot(cutX - richPoints[i], cutY - richPoints[i + 1]);

						if (dist >= localEraserRadius) {
							richLine1 = richPoints.slice(0, i + 2);
							cutStartIndex = i;
							break;
						}
					}

					for (let i = closestIndex + 2; i < richPoints.length - 2; i += 2) {
						const dist = Math.hypot(cutX - richPoints[i], cutY - richPoints[i + 1]);

						if (dist >= localEraserRadius) {
							richLine2 = richPoints.slice(i);
							cutEndIndex = i;
							break;
						}
					}

					if (richLine1 && richLine1.length < 4) {
						richLine1 = undefined;
					}

					if (richLine2 && richLine2.length < 4) {
						richLine2 = undefined;
					}

					if (richLine1 && cutStartIndex !== undefined) {
						const cutX = richLine1[richLine1.length - 2];
						const cutY = richLine1[richLine1.length - 1];
						const seg = segmentIndices[cutStartIndex / 2];
						const endVertexIdx = (seg + 1) * 2;

						const segEndX = linePoints[endVertexIdx];
						const segEndY = linePoints[endVertexIdx + 1];
						const distToEnd = Math.hypot(cutX - segEndX, cutY - segEndY);

						let line1: number[];

						if (distToEnd < 0.5) {
							line1 = linePoints.slice(0, endVertexIdx + 2);
						} else {
							line1 = [...linePoints.slice(0, endVertexIdx), cutX, cutY];
						}
						line1 = [...linePoints.slice(0, endVertexIdx), cutX, cutY];

						if (line1.length >= 4) {
							newLinePoints.push(line1);
						}
					}

					if (richLine2 && cutEndIndex !== undefined) {
						const cutX = richLine2[0];
						const cutY = richLine2[1];
						const seg = segmentIndices[cutEndIndex / 2];
						const startVertexIdx = (seg + 1) * 2;

						const segStartX = linePoints[startVertexIdx];
						const segStartY = linePoints[startVertexIdx + 1];
						const distToStart = Math.hypot(cutX - segStartX, cutY - segStartY);

						let line2: number[];

						if (distToStart < 0.5) {
							line2 = linePoints.slice(startVertexIdx);
						} else {
							line2 = [cutX, cutY, ...linePoints.slice(startVertexIdx)];
						}
						line2 = [cutX, cutY, ...linePoints.slice(startVertexIdx)];

						if (line2.length >= 4) {
							newLinePoints.push(line2);
						}
					}
				}

				if (!hasLineIntersected) {
					newLinePoints.push(linePoints);
				}
			}

			if (hasGroupIntersected) {
				if (newLinePoints.length > 0) {
					nodesToUpdate.set(node.id, newLinePoints);
				} else {
					nodesToDelete.add(node.id);
				}
			}
		}

		if (nodesToUpdate.size > 0 || nodesToDelete.size > 0) {
			updateNodes({
				nodes: prev => {
					const filteredNodes =
						nodesToDelete.size > 0 ? prev.filter(node => !nodesToDelete.has(node.id)) : prev;

					return filteredNodes.map(node => {
						if (node.type === 'drawnLine') {
							const updatedPoints = nodesToUpdate.get(node.id);

							if (updatedPoints) {
								return {
									...node,
									points: updatedPoints,
								};
							}
						}

						return node;
					});
				},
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
		if (isErasing && !isPrecisionEraser) {
			setIsErasing(false);
			setTrailPoints([]);
		}
	}, [isPrecisionEraser, isErasing]);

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

	return { handlePrecisionErasingPointerDown: handlePointerDown };
}
