import * as React from 'react';
import { useAtomValue } from 'jotai';
import Konva from 'konva';
import { Arrow, Group } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { MIN_LINE_STROKE_HIT, ROOT_NODE_NAME } from '@/features/board/constants';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { stageStore } from '@/features/board/store/stage';
import { DEFAULT_RECT } from '@/features/board/utils/geometry';
import { coordsToPoints, getPointsBounds } from '@/features/board/utils/geometry/points';
import { getLineTension } from '@/features/board/utils/nodes';
import { getNodeLineDash } from '../get-node-line-dash';
import type { NodeProps } from '../node-props';

export const Line = React.memo(function Line({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const zoom = useAtomValue(stageStore.zoomAtom);
	const isHidden = useAtomValue(nodesStore.isNodeHidden(id));
	const isLocked = useAtomValue(nodesStore.isNodeLocked(id));

	const isLine = node?.type === 'line';

	const strokeColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isLine ? node.styles.strokeColor : null)
	);
	const fillColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isLine ? node.styles.fillColor : null)
	);

	const { setNodeRef } = useBoardContext();

	const arrowRef = React.useRef<Konva.Arrow>(null);

	if (!isLine || isHidden) {
		return null;
	}

	const strokeWidth = node.styles.strokeWidth * zoom;
	const hitStrokeWidth = Math.max(strokeWidth, MIN_LINE_STROKE_HIT);
	const tension = getLineTension(node);

	return (
		<Group
			ref={ref => {
				if (ref) {
					ref.getClientRect = config => {
						if (config?.skipTransform) {
							return getPointsBounds(node.points, tension);
						}

						return arrowRef.current
							? arrowRef.current.getClientRect({ ...config, skipStroke: true })
							: DEFAULT_RECT;
					};
				}

				setNodeRef(id, ref);
			}}
			id={id}
			name={`${node.type} ${ROOT_NODE_NAME}`}
			draggable={false}
			listening={!isHidden && !isLocked}
			onTransform={event => {
				const group = event.target;
				const groupTransform = group.getTransform();
				const newPoints = node.points.map(point => groupTransform.point(point));

				const inverseTransform = groupTransform.copy().invert();

				arrowRef.current?.setAttrs({
					points: newPoints.flatMap(point => [point.x, point.y]),
					...inverseTransform.decompose(),
				});
			}}
			onTransformEnd={() => {
				arrowRef.current?.setAttrs({
					points: arrowRef.current.points(),
					x: 0,
					y: 0,
					rotation: 0,
					scaleX: 1,
					scaleY: 1,
					skewX: 0,
					skewY: 0,
				});
			}}
			{...otherProps}
		>
			<Arrow
				ref={ref => {
					if (ref) {
						ref.getSelfRect = () => getPointsBounds(coordsToPoints(ref.points()), ref.tension());
					}
					arrowRef.current = ref;
				}}
				stroke={strokeColor}
				fill={node.styles.closed ? fillColor : strokeColor}
				strokeWidth={strokeWidth}
				strokeScaleEnabled={false}
				hitStrokeWidth={hitStrokeWidth}
				dash={getNodeLineDash(
					node.styles.strokeStyle,
					node.styles.strokeWidth,
					node.styles.rounded
				)}
				points={node.points.flatMap(point => [point.x, point.y])}
				lineJoin={node.styles.rounded ? 'round' : undefined}
				lineCap={node.styles.rounded ? 'round' : undefined}
				pointerAtBeginning={node.styles.startHead === 'arrow'}
				pointerAtEnding={node.styles.endHead === 'arrow'}
				closed={node.styles.closed}
				opacity={node.styles.opacity}
				tension={tension}
			/>
		</Group>
	);
});
