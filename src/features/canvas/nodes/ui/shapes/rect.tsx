import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect as KonvaRect } from 'react-konva';
import { useCanvasContext } from '@/features/canvas/canvas-context';
import { getLineDash } from '@/features/canvas/helpers/get-line-dash';
import { nodeCustomizationStore } from '@/features/canvas/node-customization';
import { nodesStore } from '../../model';
import type { ShapeProps } from './shape-props';

export const Rect = React.memo(function Rect({ id, ...otherProps }: ShapeProps) {
	const node = useAtomValue(nodesStore.nodeById(id));

	const isRect = node && node.type === 'Rectangle';

	const color = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isRect ? node.color : null,
			opacity: isRect ? node.opacity : 1,
		})
	);
	const strokeColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isRect ? node.strokeColor : null,
			opacity: isRect ? node.strokeOpacity : 1,
		})
	);

	const { setNodeRef } = useCanvasContext();

	if (!isRect) {
		return null;
	}

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			x={node.x}
			y={node.y}
			rotation={node.rotation}
			draggable={true}
			name={node.type}
			{...otherProps}
		>
			<KonvaRect
				id={`${id}__shape`}
				width={node.width}
				height={node.height}
				fill={color}
				cornerRadius={node.cornerRadius}
			/>
			{node.strokeColor !== null && (
				<KonvaRect
					id={`${id}__border`}
					x={node.strokeWidth / 2}
					y={node.strokeWidth / 2}
					width={node.width - node.strokeWidth}
					height={node.height - node.strokeWidth}
					fill="transparent"
					stroke={strokeColor}
					strokeWidth={node.strokeWidth}
					listening={false}
					cornerRadius={node.cornerRadius.map(value => Math.max(value - node.strokeWidth / 2, 0))}
					dash={getLineDash(node.strokeStyle, node.strokeWidth)}
				/>
			)}
		</Group>
	);
});
