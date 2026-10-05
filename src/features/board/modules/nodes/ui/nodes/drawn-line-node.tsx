import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Line } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { nodeCustomizationStore } from '../../../node-customization';
import { getLineDash, isDrawnLineNode } from '../../helpers';
import { nodesStore } from '../../model';
import type { NodeProps } from './node-props';

export const DrawnLineNode = React.memo(function DrawnLineNode({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isDrawnLine = isDrawnLineNode(node);
	const color = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isDrawnLine ? node.strokeColor : 1,
			opacity: isDrawnLine ? node.strokeOpacity : 1,
		})
	);

	const { setNodeRef } = useBoardContext();

	if (!isDrawnLine) {
		return null;
	}

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			scaleX={node.scaleX}
			scaleY={node.scaleY}
			rotation={node.rotation}
			draggable={true}
			{...otherProps}
		>
			{node.points.map((points, index) => (
				<Line
					key={index}
					points={points}
					stroke={color}
					strokeWidth={node.strokeWidth}
					tension={0.5}
					lineCap="round"
					lineJoin="round"
					dash={getLineDash(node.strokeStyle, node.strokeWidth, true)}
				/>
			))}
		</Group>
	);
});
