import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Line } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { nodeCustomizationStore } from '../../../node-customization';
import { getLineDash } from '../../helpers';
import { nodesStore } from '../../model';
import type { ShapeProps } from './shape-props';

export const DrawnLine = React.memo(function DrawnLine({ id, ...otherProps }: ShapeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isDrawnLine = node && node.type === 'DrawnLine';
	const color = useAtomValue(
		nodeCustomizationStore.getColor({ value: node.strokeColor, opacity: node.strokeOpacity })
	);

	const { setNodeRef } = useBoardContext();

	if (!isDrawnLine) {
		return null;
	}

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			x={node.x}
			y={node.y}
			scaleX={node.scaleX}
			scaleY={node.scaleY}
			rotation={node.rotation}
			draggable={true}
			name={node.type}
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
					perfectDrawEnabled={false}
					dash={getLineDash(node.strokeStyle, node.strokeWidth, true)}
				/>
			))}
		</Group>
	);
});
