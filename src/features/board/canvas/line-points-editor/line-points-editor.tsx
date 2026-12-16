import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { Circle, Group } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { dragStore } from '../../store/drag';
import { nodesStore } from '../../store/nodes';
import { stageStore } from '../../store/stage';
import { expandPoints } from '../../utils/geometry/points';
import { getLineTension, isLineNode } from '../../utils/nodes';
import { useLinePointPointer } from './use-line-point-pointer';
import { useLinePointsEditorHotkeys } from './use-line-points-editor-hotkeys';
import { TOKENS } from '@/shared/tokens';
import { BOARD_TOKENS } from '../../tokens';

function LinePointHandles({ nodeId }: { nodeId: string }) {
	const node = useAtomValue(nodesStore.getNodeById(nodeId));
	const isNodesDragging = useAtomValue(dragStore.isNodesDraggingAtom);
	const parentOrigin = useAtomValue(nodesStore.nodeTreeAtom).originOf(nodeId);
	const zoom = useAtomValue(stageStore.zoomAtom);
	const selectedPoint = useAtomValue(nodesStore.selectedLinePointAtom);
	const draggedPoint = useAtomValue(nodesStore.draggedLinePointAtom);
	const setSelectedLinePoint = useSetAtom(nodesStore.selectedLinePointAtom);
	const [editableLinePoints, setEditableLinePoints] = useAtom(nodesStore.editableLinePointsAtom);

	const { theme } = useTheme();
	const { handlePointerDown } = useLinePointPointer();

	React.useEffect(() => {
		if (node && isLineNode(node)) {
			const points = expandPoints(node.points, getLineTension(node));

			setEditableLinePoints(points);
		}
	}, [node]);

	React.useEffect(() => {
		return () => {
			setSelectedLinePoint(null);
			setEditableLinePoints(null);
		};
	}, []);

	if (!node || !isLineNode(node) || editableLinePoints === null || isNodesDragging) {
		return null;
	}

	const accentColor = theme === 'dark' ? TOKENS.Colors.Accent_500 : TOKENS.Colors.Accent_700;
	const secondaryColor = theme === 'dark' ? BOARD_TOKENS.Grid.Fill_Dark : BOARD_TOKENS.Grid.Fill_Light;
	const minDistance = 20 / zoom

	return (
		<Group x={parentOrigin.x} y={parentOrigin.y}>
			{editableLinePoints.map((point, index) => {
				const isSelected = selectedPoint?.nodeId === nodeId && selectedPoint.index === index;
				const isDragging = draggedPoint?.nodeId === nodeId && draggedPoint.index === index;

				if (!point.vertex) {
					const prevPoint = editableLinePoints[index - 1];
					const nextPoint = editableLinePoints[index + 1];
					const distToPrev = Math.hypot(prevPoint.x - point.x, prevPoint.y - point.y);
					const distToNext = Math.hypot(nextPoint.x - point.x, nextPoint.y - point.y);

					if (distToPrev < minDistance || distToNext < minDistance) {
						return null
					}
				}

				return (
					<Circle
						key={index}
						x={point.x}
						y={point.y}
						radius={isDragging ? 8 / zoom : 6 / zoom}
						fill={
							isSelected || isDragging ? accentColor : point.vertex ? secondaryColor : accentColor
						}
						stroke={
							isSelected || isDragging ? accentColor : point.vertex ? accentColor : secondaryColor
						}
						strokeWidth={point.vertex ? 2 : 4}
						strokeScaleEnabled={false}
						perfectDrawEnabled={false}
						onPointerDown={event => handlePointerDown(event, index)}
					/>
				);
			})}
		</Group>
	);
}

export const LinePointsEditor = React.memo(function LinePointsEditor() {
	const editableLineId = useAtomValue(nodesStore.editableLineIdAtom);

	useLinePointsEditorHotkeys();

	console.log('editor')

	if (!editableLineId) {
		return null;
	}

	return <LinePointHandles nodeId={editableLineId} />;
});
