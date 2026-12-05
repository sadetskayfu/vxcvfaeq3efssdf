import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { isFrameNode } from '@/features/board/utils/nodes';
import type { NodeProps } from '../node-props';
import type Konva from 'konva';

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
	const contentRef = React.useRef<Konva.Group>(null);
	const backgroundRef = React.useRef<Konva.Rect>(null);

	if (!isFrame) {
		return null;
	}

	return (
		<Group
			ref={ref => {
				if (ref) {
					ref.getClientRect = config =>
						backgroundRef.current
							? backgroundRef.current.getClientRect(config)
							: { x: 0, y: 0, width: 0, height: 0 };
				}
				setNodeRef(id, ref);
			}}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			draggable={true}
			clip={{ x: 0, y: 0, width: node.width, height: node.height }}
			onTransform={event => {
				const group = event.target;
				contentRef.current?.scale({ x: 1 / group.scaleX(), y: 1 / group.scaleY() });
			}}
			onTransformEnd={() => contentRef.current?.scale({ x: 1, y: 1 })}
			{...otherProps}
		>
			<Rect
				ref={backgroundRef}
				name={node.type}
				width={node.width}
				height={node.height}
				stroke={'green'}
				fill={color}
			/>
			<Group ref={contentRef}>{children}</Group>
		</Group>
	);
});
