import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Line } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { backgroundStore } from '../../../background';
import { nodeCustomizationStore } from '../../../node-customization';
import { nodeSelectionStore } from '../../../node-selection';
import { getLineDash, isLineNode } from '../../helpers';
import { nodesStore } from '../../model';
import type { NodeProps } from './node-props';

export const LineNode = React.memo(function LineNode({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const isSelected = useAtomValue(nodeSelectionStore.isSelected(id));

	const isLine = isLineNode(node);

	const strokeColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isLine ? node.strokeColor : null,
			opacity: isLine ? node.strokeOpacity : 1,
		})
	);

	const { setNodeRef } = useBoardContext();

	if (!isLine) {
		return null;
	}

	const hitStrokeWidth = Math.max(node.strokeWidth, (isSelected ? 30 : 10) / zoom);

	return (
		<Line
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			draggable={true}
			stroke={strokeColor}
			strokeWidth={node.strokeWidth}
			hitStrokeWidth={hitStrokeWidth}
			dash={getLineDash(node.strokeStyle, node.strokeWidth, true)}
			points={node.points.flatMap(point => [point.x, point.y])}
			lineJoin="round"
			lineCap="round"
			{...otherProps}
		/>
	);
});
