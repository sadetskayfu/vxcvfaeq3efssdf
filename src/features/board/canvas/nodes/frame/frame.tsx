import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { ROOT_NODE_NAME } from '@/features/board/constants';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { BOARD_TOKENS } from '@/features/board/tokens';
import { DEFAULT_RECT } from '@/features/board/utils/geometry';
import { ContainerLabel } from '../container-label';
import type { NodeProps } from '../node-props';
import type Konva from 'konva';

export const Frame = React.memo(function Frame({
	id,
	children,
	...otherProps
}: NodeProps & { children?: React.ReactNode }) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isHidden = useAtomValue(nodesStore.isNodeHidden(id));
	const isLocked = useAtomValue(nodesStore.isNodeLocked(id));

	const isFrame = node?.type === 'frame';

	const fillColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isFrame ? node.styles.fillColor : null)
	);

	const { setNodeRef } = useBoardContext();

	const backgroundRef = React.useRef<Konva.Rect>(null);
	const borderRef = React.useRef<Konva.Rect>(null);
	const contentContainerRef = React.useRef<Konva.Group>(null);
	const labelRef = React.useRef<Konva.Group>(null);

	if (!isFrame || isHidden) {
		return null;
	}

	const strokeWidth = node.styles.fillColor === null ? BOARD_TOKENS.Frame.StrokeWidth : 0;

	return (
		<Group
			ref={ref => {
				if (ref) {
					ref.getClientRect = config =>
						backgroundRef.current ? backgroundRef.current.getClientRect(config) : DEFAULT_RECT;
				}
				setNodeRef(id, ref);
			}}
			id={id}
			name={`${node.type} ${ROOT_NODE_NAME}`}
			x={node.x}
			y={node.y}
			draggable={false}
			listening={!isHidden && !isLocked}
			onTransform={event => {
				const group = event.target;
				const scaleX = group.scaleX();
				const scaleY = group.scaleY();

				contentContainerRef.current?.setAttrs({
					scaleX: 1 / scaleX,
					scaleY: 1 / scaleY,
					clipWidth: node.width * scaleX,
					clipHeight: node.height * scaleY,
				});
				labelRef.current?.scale({ x: 1 / scaleX, y: 1 / scaleY });
				borderRef.current?.setAttrs({
					width: node.width * scaleX - strokeWidth,
					height: node.height * scaleY - strokeWidth,
				});
			}}
			onTransformEnd={() => {
				contentContainerRef.current?.setAttrs({
					scaleX: 1,
					scaleY: 1,
					clipWidth: node.width,
					clipHeight: node.height
				})
				labelRef.current?.scale({ x: 1, y: 1 });
				borderRef.current?.setAttrs({
					width: node.width - strokeWidth,
					height: node.height - strokeWidth
				})
			}}
			{...otherProps}
		>
			<Rect ref={backgroundRef} width={node.width} height={node.height} fill={fillColor} />
			<Group
				ref={contentContainerRef}
				clip={
					node.styles.clipped ? { x: 0, y: 0, width: node.width, height: node.height } : undefined
				}
			>
				{strokeWidth > 0 && (
					<Rect
						ref={borderRef}
						x={strokeWidth / 2}
						y={strokeWidth / 2}
						width={node.width - strokeWidth}
						height={node.height - strokeWidth}
						strokeWidth={strokeWidth}
						stroke={BOARD_TOKENS.Frame.Stroke}
						listening={false}
					/>
				)}
				{children}
			</Group>
			<ContainerLabel ref={labelRef} nodeId={id} text={node.name} containerWidth={node.width} />
		</Group>
	);
});
