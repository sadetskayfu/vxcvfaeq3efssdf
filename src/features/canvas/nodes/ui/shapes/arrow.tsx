import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Arrow as KonvaArrow } from 'react-konva';
import { backgroundStore } from '@/features/canvas/background';
import { useCanvasContext } from '@/features/canvas/canvas-context';
import { getLineDash } from '@/features/canvas/helpers/get-line-dash';
import { nodeCustomizationStore } from '@/features/canvas/node-customization';
import { nodeSelectionStore } from '@/features/canvas/node-selection';
import { nodesStore } from '../../model';
import type { ShapeProps } from './shape-props';

export const Arrow = React.memo(function Arrow({ id, ...otherProps }: ShapeProps) {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const node = useAtomValue(nodesStore.nodeById(id));
	const isSelected = useAtomValue(nodeSelectionStore.isSelected(id));

	const isArrow = node && node.type === 'Arrow';

	const strokeColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isArrow ? node.strokeColor : null,
			opacity: isArrow ? node.strokeOpacity : 1,
		})
	);

	const { setNodeRef } = useCanvasContext();

	if (!isArrow) {
		return null;
	}

	const hitStrokeWidth = Math.max(node.strokeWidth, (isSelected ? 30 : 10) / zoom);

	return (
		<KonvaArrow
			ref={ref => setNodeRef(id, ref)}
			id={id}
			draggable={true}
			name={node.type}
			stroke={strokeColor}
			fill={strokeColor}
			strokeWidth={node.strokeWidth}
			hitStrokeWidth={hitStrokeWidth}
			dash={getLineDash(node.strokeStyle, node.strokeWidth, true)}
			points={node.points.flatMap(point => [point.x, point.y])}
			lineJoin="round"
            lineCap='round'
			{...otherProps}
		/>
	);
});
