import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Arrow } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { nodeCustomizationStore } from '../../../node-customization';
import { nodeSelectionStore } from '../../../node-selection';
import { zoomStore } from '../../../zoom';
import { getLineDash, isLineNode } from '../../helpers';
import { nodesStore } from '../../model';
import type { NodeProps } from './node-props';

export const Line = React.memo(function Line({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const zoom = useAtomValue(zoomStore.zoomAtom);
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
		<Arrow
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			draggable={true}
			stroke={strokeColor}
			fill={strokeColor}
			strokeWidth={node.strokeWidth}
			hitStrokeWidth={hitStrokeWidth}
			dash={getLineDash(node.strokeStyle, node.strokeWidth, node.rounded)}
			points={node.points.flatMap(point => [point.x, point.y])}
			lineJoin={node.rounded ? 'round' : undefined}
			lineCap={node.rounded ? 'round' : undefined}
			pointerAtBeginning={node.startHead === 'arrow'}
			pointerAtEnding={node.endHead === 'arrow'}
			{...otherProps}
		/>
	);
});
