import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Shape as KonvaShape } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { nodeCustomizationStore } from '@/features/board/modules/node-customization';
import { transformerStore } from '@/features/board/modules/transformer';
import { isNotEmptyText } from '@/shared/ui/editable';
import { isFigureNode } from '../../../helpers';
import { nodesStore } from '../../../model';
import { figureHitFunc } from './figure-hit-func';
import { figureSceneFunc } from './figure-scene-func';
import { FigureText } from './figure-text';
import { getFigurePathBuilder } from './path';
import type { NodeProps } from '../node-props';

export const Figure = React.memo(function Figure({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));

	// Force update when transformer rect is changed
	useAtomValue(transformerStore.forceUpdateOnTransform(id));

	const isFigure = isFigureNode(node);

	const fillColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isFigure ? node.fillColor : null,
			opacity: isFigure ? node.fillOpacity : 1,
		})
	);

	const strokeColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isFigure ? node.strokeColor : null,
			opacity: isFigure ? node.strokeOpacity : 1,
		})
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
			opacity={node.opacity}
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
				// shadowBlur={100}
				// shadowColor="red"
				// shadowOffsetX={10}
				// shadowOffsetY={10}
				//shadowEnabled={false}
				sceneFunc={(context, shape) =>
					figureSceneFunc(context, shape, pathBuilder, {
						strokeEnabled: node.strokeColor !== null,
						strokeWidth: node.strokeWidth,
						strokeColor,
						strokeStyle: node.strokeStyle,
						fillColor,
						cornerRadius: node.cornerRadius,
					})
				}
				hitFunc={(context, shape) =>
					figureHitFunc(context, shape, pathBuilder, { cornerRadius: node.cornerRadius })
				}
			/>
			{isNotEmptyText(node.text) && <FigureText id={id} />}
		</Group>
	);
});
