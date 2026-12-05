import * as React from 'react';
import { useAtomValue } from 'jotai';
import Konva from 'konva';
import { Arrow } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { stageStore } from '@/features/board/store/stage';
import { getRectFromPoints } from '@/features/board/utils/geometry';
import { isLineNode } from '@/features/board/utils/nodes';
import { getNodeLineDash } from '../get-node-line-dash';
import { lineHitFunc } from './line-hit-func';
import type { NodeProps } from '../node-props';

export const Line = React.memo(function Line({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isSelected = useAtomValue(nodesStore.isNodeSelected(id));
	const zoom = useAtomValue(stageStore.zoomAtom);

	const isLine = isLineNode(node);

	const strokeColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isLine ? node.styles.strokeColor : null)
	);

	const { setNodeRef } = useBoardContext();

	if (!isLine) {
		return null;
	}

	const strokeWidth = node.styles.strokeWidth * zoom;
	const hitStrokeWidth = strokeWidth + 10;

	return (
		<Arrow
			ref={ref => {
				if (ref) {
					ref.getSelfRect = () => getRectFromPoints(ref.points());
					ref.getClientRect = config =>
						Konva.Shape.prototype.getClientRect.call(ref, { ...config, skipStroke: true });
				}

				setNodeRef(id, ref);
			}}
			id={id}
			name={node.type}
			draggable={true}
			stroke={strokeColor}
			fill={strokeColor}
			strokeWidth={strokeWidth}
			strokeScaleEnabled={false}
			hitStrokeWidth={hitStrokeWidth}
			hitFunc={isSelected ? lineHitFunc : undefined}
			dash={getNodeLineDash(node.styles.strokeStyle, node.styles.strokeWidth, node.styles.rounded)}
			points={node.points.flatMap(point => [point.x, point.y])}
			lineJoin={node.styles.rounded ? 'round' : undefined}
			lineCap={node.styles.rounded ? 'round' : undefined}
			pointerAtBeginning={node.styles.startHead === 'arrow'}
			pointerAtEnding={node.styles.endHead === 'arrow'}
			opacity={node.styles.opacity}
			{...otherProps}
		/>
	);
});
