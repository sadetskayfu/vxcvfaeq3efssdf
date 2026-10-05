import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Ellipse, Group } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { isNotEmptyText } from '@/shared/ui/editable';
import { nodeCustomizationStore } from '../../../node-customization';
import { isEllipseNode } from '../../helpers';
import { nodesStore } from '../../model';
import { ShapeBorder } from './shape-border';
import { ShapeText } from './shape-text';
import type { NodeProps } from './node-props';

export const EllipseNode = React.memo(function EllipseNode({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));

	const isEllipse = isEllipseNode(node);

	const color = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isEllipse ? node.color : null,
			opacity: isEllipse ? node.opacity : 1,
		})
	);

	const { setNodeRef } = useBoardContext();

	if (!isEllipse) {
		return null;
	}

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			rotation={node.rotation}
			draggable={true}
			{...otherProps}
		>
			<Ellipse
				id={`${id}__shape`}
				x={node.radiusX}
				y={node.radiusY}
				radiusX={node.radiusX}
				radiusY={node.radiusY}
				fill={color}
			/>
			{node.strokeColor !== null && <ShapeBorder id={id} />}
			{isNotEmptyText(node.text) && <ShapeText id={id} />}
		</Group>
	);
});
