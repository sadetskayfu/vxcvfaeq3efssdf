import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Shape as KonvaShape } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { ROOT_NODE_NAME } from '@/features/board/constants';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { isNodeSupportsRounding } from '@/features/board/utils/nodes';
import { isNotEmptyText } from '@/shared/ui/editable';
import { figureHitFunc } from './figure-hit-func';
import { figureSceneFunc } from './figure-scene-func';
import { FigureText } from './figure-text';
import { getFigurePathBuilder } from './path';
import type { NodeProps } from '../node-props';
import type { Shape } from 'konva/lib/Shape';

export const Figure = React.memo(function Figure({ id, ...otherProps }: NodeProps) {
	const contentRef = React.useRef<Shape>(null);
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isHidden = useAtomValue(nodesStore.isNodeHidden(id));
	const isLocked = useAtomValue(nodesStore.isNodeLocked(id));

	const isFigure = node?.type === 'figure';

	const fillColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isFigure ? node.styles.fillColor : null)
	);
	const strokeColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isFigure ? node.styles.strokeColor : null)
	);

	const { setNodeRef } = useBoardContext();

	if (!isFigure || isHidden) {
		return null;
	}

	const pathBuilder = getFigurePathBuilder(node.subType);

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={`${node.type} ${ROOT_NODE_NAME}`}
			x={node.x}
			y={node.y}
			rotation={node.rotation}
			opacity={node.styles.opacity}
			draggable={false}
			listening={!isHidden && !isLocked}
			onTransform={event => {
				const target = event.target;
				const scaleX = Math.abs(target.scaleX());
				const scaleY = Math.abs(target.scaleY());

				contentRef.current?.setAttrs({
					scaleX: 1 / scaleX,
					scaleY: 1 / scaleY,
					width: node.width * scaleX,
					height: node.height * scaleY,
				});
			}}
			onTransformEnd={() => {
				contentRef.current?.setAttrs({
					scaleX: 1,
					scaleY: 1,
					width: node.width,
					height: node.height,
				});
			}}
			{...otherProps}
		>
			<Group
				x={node.flippedX ? node.width : 0}
				y={node.flippedY ? node.height : 0}
				scaleX={node.flippedX ? -1 : 1}
				scaleY={node.flippedY ? -1 : 1}
			>
				<KonvaShape
					ref={contentRef}
					width={node.width}
					height={node.height}
					sceneFunc={(context, shape) =>
						figureSceneFunc(context, shape, pathBuilder, {
							strokeEnabled: node.styles.strokeColor !== null,
							strokeWidth: node.styles.strokeWidth,
							strokeColor,
							strokeStyle: node.styles.strokeStyle,
							fillColor: node.styles.fillColor ? fillColor : undefined,
							cornerRadius: isNodeSupportsRounding(node) ? node.styles.cornerRadius : undefined,
						})
					}
					hitFunc={(context, shape) =>
						figureHitFunc(context, shape, pathBuilder, {
							cornerRadius: isNodeSupportsRounding(node) ? node.styles.cornerRadius : undefined,
						})
					}
				/>
				{isNotEmptyText(node.text) && <FigureText id={id} />}
			</Group>
		</Group>
	);
});
