import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect as KonvaRect } from 'react-konva';
import { useCanvasContext } from '@/features/canvas/canvas-context';
import { nodeCustomizationStore } from '@/features/canvas/node-customization';
import { nodesStore } from '../../model';
import type Konva from 'konva';

export const Rect = React.memo(function Rect({
	id,
	...otherProps
}: {
	id: string;
	onPointerClick: (event: Konva.KonvaPointerEvent) => void;
	onDragStart: (event: Konva.KonvaEventObject<DragEvent>) => void;
	onDragMove: (event: Konva.KonvaEventObject<DragEvent>) => void;
	onDragEnd: (event: Konva.KonvaEventObject<DragEvent>) => void;
}) {
	const [node] = useAtomValue(nodesStore.nodeById(id));

	const isRect = node && node.type === 'Rectangle';

	const color = useAtomValue(
		nodeCustomizationStore.getColor({ value: node.color, opacity: node.opacity })
	);
	const borderColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isRect ? node.borderColor : null,
			opacity: isRect ? node.borderOpacity : 1,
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
			skewX={node.skewX}
			skewY={node.skewY}
			draggable={true}
			{...otherProps}
		>
			<KonvaRect
				id={`${id}__shape`}
				width={node.width}
				height={node.height}
				fill={color}
			/>
			{node.borderColor !== null && (
				<KonvaRect
					id={`${id}__border`}
					x={node.borderWidth / 2}
					y={node.borderWidth / 2}
					width={node.width - node.borderWidth}
					height={node.height - node.borderWidth}
					fill="transparent"
					stroke={borderColor}
					strokeWidth={node.borderWidth}
					listening={false}
				/>
			)}
		</Group>
	);
});
