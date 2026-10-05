import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { myBoardsStore } from '@/features/my-boards';
import { isFrameNode } from '../../helpers';
import { nodesStore } from '../../model';
import type { NodeProps } from './node-props';

export const FrameNode = React.memo(function FrameNode({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));

	const isFrame = isFrameNode(node);

	const color = useAtomValue(myBoardsStore.getColorHexByValue(isFrame ? node.fillColor : null));

	const { setNodeRef } = useBoardContext();

	if (!isFrame) {
		return null;
	}

	return (
		<Rect
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			width={node.width}
			height={node.height}
			fill={color}
			stroke='white'
			strokeWidth={2}
			draggable={true}
			{...otherProps}
		/>
	);
});
