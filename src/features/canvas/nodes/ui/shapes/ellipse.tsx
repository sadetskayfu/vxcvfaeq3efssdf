import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Ellipse as KonvaEllipse } from 'react-konva';
import { useCanvasContext } from '@/features/canvas/canvas-context';
import { getLineDash } from '@/features/canvas/helpers/get-line-dash';
import { nodeCustomizationStore } from '@/features/canvas/node-customization';
import { nodesStore } from '../../model';
import type { ShapeProps } from './shape-props';

export const Ellipse = React.memo(function Ellipse({ id, ...otherProps }: ShapeProps) {
	const node = useAtomValue(nodesStore.nodeById(id));

	const isEllipse = node && node.type === 'Ellipse';

	const color = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isEllipse ? node.color : null,
			opacity: isEllipse ? node.opacity : 1,
		})
	);
	const borderColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isEllipse ? node.strokeColor : null,
			opacity: isEllipse ? node.strokeOpacity : 1,
		})
	);

	const { setNodeRef } = useCanvasContext();

	if (!isEllipse) {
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
			<KonvaEllipse
				id={`${id}__shape`}
				radiusX={node.radiusX}
				radiusY={node.radiusY}
				fill={color}
			/>
			{node.strokeColor !== null && (
				<KonvaEllipse
					id={`${id}__border`}
					radiusX={node.radiusX - node.strokeWidth / 2}
					radiusY={node.radiusY - node.strokeWidth / 2}
					fill="transparent"
					stroke={borderColor}
					strokeWidth={node.strokeWidth}
					listening={false}
					dash={getLineDash(node.strokeStyle, node.strokeWidth)}
				/>
			)}
		</Group>
	);
});
