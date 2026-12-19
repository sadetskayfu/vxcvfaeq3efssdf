import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group, Shape } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { ROOT_NODE_NAME } from '@/features/board/constants';
import { traceOutline } from '@/features/board/modules/freehand';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { nodesStore } from '@/features/board/store/nodes';
import { getDrawnLineGeometry } from '@/features/board/utils/nodes';
import type { NodeProps } from '../node-props';
import type { Point } from '@/features/board/types';
import type Konva from 'konva';

function tracePolygon(context: Konva.Context, points: readonly Point[]) {
	points.forEach((point, index) =>
		index === 0 ? context.moveTo(point.x, point.y) : context.lineTo(point.x, point.y)
	);
	context.closePath();
}

export const DrawnLine = React.memo(function DrawnLine({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isHidden = useAtomValue(nodesStore.isNodeHidden(id));
	const isLocked = useAtomValue(nodesStore.isNodeLocked(id));

	const isDrawnLine = node?.type === 'drawnLine';

	const strokeColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isDrawnLine ? node.styles.strokeColor : null)
	);
	const fillColor = useAtomValue(
		colorPresetsStore.getColorCssStringByIndex(isDrawnLine ? node.styles.fillColor : null)
	);

	const { setNodeRef } = useBoardContext();

	if (!isDrawnLine || isHidden) {
		return null;
	}

	// геометрия кэшируется по точкам: перенос и масштаб её не пересчитывают
	const geometry = getDrawnLineGeometry(node);
	const isClosed = geometry.closed;
	const outlineWidth = node.styles.strokeWidth;

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={`${node.type} ${ROOT_NODE_NAME}`}
			x={node.x}
			y={node.y}
			rotation={node.rotation}
			scaleX={node.scaleX}
			scaleY={node.scaleY}
			opacity={node.styles.opacity}
			draggable={false}
			listening={!isHidden && !isLocked}
			{...otherProps}
		>
			<Shape
				ref={ref => {
					if (ref) {
						// У Shape без размеров собственный габарит нулевой. Здесь — габарит тела линии;
						// половину обводки Konva добавит в getClientRect сам, и выйдет ровно
						// getDrawnLineLocalBounds — как у рамки выделения и в дереве узлов.
						ref.getSelfRect = () => getDrawnLineGeometry(node).bodyBounds;
					}
				}}
				// Открытая: тело — fillColor, вокруг обводка strokeColor (как в демо perfect-freehand).
				// Замкнутая: тело — strokeColor без обводки, внутренность — fillColor.
				fill={isClosed ? strokeColor : fillColor}
				fillEnabled={isClosed || node.styles.fillColor !== null}
				stroke={strokeColor}
				strokeWidth={outlineWidth}
				strokeEnabled={!isClosed && outlineWidth > 0}
				lineJoin="round"
				sceneFunc={(context, shape) => {
					if (isClosed && node.styles.fillColor !== null) {
						context.beginPath();
						tracePolygon(context, geometry.centerline);
						context.setAttr('fillStyle', fillColor);
						context.fill();
					}

					context.beginPath();
					traceOutline(context, geometry.outline);
					context.fillStrokeShape(shape);
				}}
				hitFunc={(context, shape) => {
					context.beginPath();

					// у замкнутого штриха попадает и внутренность
					if (isClosed) {
						tracePolygon(context, geometry.centerline);
					}

					traceOutline(context, geometry.outline);
					context.fillStrokeShape(shape);
				}}
			/>
		</Group>
	);
});
