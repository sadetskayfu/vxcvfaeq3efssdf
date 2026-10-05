import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { isNotEmptyText } from '@/shared/ui/editable';
import { nodeCustomizationStore } from '../../../node-customization';
import { isEllipseNode, isShapeNode } from '../../helpers';
import { nodesStore } from '../../model';
import { ShapeBorder } from './shape-border';
import { ShapeText } from './shape-text';
import type { NodeProps } from './node-props';

export const RectNode = React.memo(function RectNode({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));

	const isRect = isShapeNode(node) && !isEllipseNode(node);

	const color = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isRect ? node.color : null,
			opacity: isRect ? node.opacity : 1,
		})
	);

	const { setNodeRef } = useBoardContext();

	if (!isRect) {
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
			<Rect
				id={`${id}__shape`}
				width={node.width}
				height={node.height}
				fill={color}
				cornerRadius={node.cornerRadius}
			/>
			{node.strokeColor !== null && <ShapeBorder id={id} />}
			{isNotEmptyText(node.text) && <ShapeText id={id} />}
		</Group>
	);
});
