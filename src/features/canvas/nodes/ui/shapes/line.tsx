import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Line as KonvaLine } from 'react-konva';
import { backgroundStore } from '@/features/canvas/background';
import { useCanvasContext } from '@/features/canvas/canvas-context';
import { getLineDash } from '@/features/canvas/helpers/get-line-dash';
import { nodeCustomizationStore } from '@/features/canvas/node-customization';
import { nodesStore } from '../../model';
import type { ShapeProps } from './shape-props';
import { nodeSelectionStore } from '@/features/canvas/node-selection';

export const Line = React.memo(function Line({ id, ...otherProps }: ShapeProps) {
    const node = useAtomValue(nodesStore.nodeById(id));
	const zoom = useAtomValue(backgroundStore.zoomAtom);
    const isSelected = useAtomValue(nodeSelectionStore.isSelected(id))
	
	const isLine = node && node.type === 'Line';

	const strokeColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isLine ? node.strokeColor : null,
			opacity: isLine ? node.strokeOpacity : 1,
		})
	);

	const { setNodeRef } = useCanvasContext();

	if (!isLine) {
		return null;
	}

    const hitStrokeWidth = Math.max(node.strokeWidth, (isSelected ? 30 : 10) / zoom)

	return (
		<KonvaLine
			ref={ref => setNodeRef(id, ref)}
			id={id}
			draggable={true}
			name={node.type}
			stroke={strokeColor}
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
