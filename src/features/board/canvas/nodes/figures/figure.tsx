import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Shape as KonvaShape } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { isFigureNode, isNodeSupportsRounding } from '@/features/board/utils/nodes';
import { isNotEmptyText } from '@/shared/ui/editable';
import { figureHitFunc } from './figure-hit-func';
import { figureSceneFunc } from './figure-scene-func';
import { FigureText } from './figure-text';
import { getFigurePathBuilder } from './path';
import type { NodeProps } from '../node-props';
import { transformerStore } from '@/features/board/store/transformer';

export const Figure = React.memo(function Figure({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));

	useAtomValue(transformerStore.forceNodeRerenderOnTransformResizing(id));

	const isFigure = isFigureNode(node);

	const fillColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isFigure ? node.styles.fillColor : null)
	);
	const strokeColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isFigure ? node.styles.strokeColor : null)
	);

	const { setNodeRef, nodeRefs } = useBoardContext();

	const nodeRef = nodeRefs.current.get(id);
	const scaleX = nodeRef ? nodeRef.scaleX() : 1;
	const scaleY = nodeRef ? nodeRef.scaleY() : 1;

	if (!isFigure) {
		return null;
	}

	const pathBuilder = getFigurePathBuilder(node.subType);

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			rotation={node.rotation}
			opacity={node.styles.opacity}
			draggable={true}
			{...otherProps}
		>
			<KonvaShape
				id={`${id}__shape`}
				name={node.type}
				width={node.width * scaleX}
				height={node.height * scaleY}
				scaleX={1 / scaleX}
				scaleY={1 / scaleY}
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
	);
});
