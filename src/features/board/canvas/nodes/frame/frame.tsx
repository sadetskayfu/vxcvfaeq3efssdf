import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { isFrameNode } from '@/features/board/utils/nodes';
import type { NodeProps } from '../node-props';

export const Frame = React.memo(function Frame({
	id,
	children,
	...otherProps
}: NodeProps & { children?: React.ReactNode }) {
	const node = useAtomValue(nodesStore.getNodeById(id));

	const isFrame = isFrameNode(node);

	const color = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isFrame ? node.styles.fillColor : null)
	);

	const { setNodeRef } = useBoardContext();

	if (!isFrame) {
		return null;
	}

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			draggable={true}
			clipWidth={node.width}
			clipHeight={node.height}
			{...otherProps}
		>
			<Rect
				id={`${id}__shape`}
				name={node.type}
				width={node.width}
				height={node.height}
				fill={color}
			/>
			<Group>{children}</Group>
			{/* {node.styles.fillColor === null && <FrameBorder id={id} />} */}
		</Group>
	);
});
