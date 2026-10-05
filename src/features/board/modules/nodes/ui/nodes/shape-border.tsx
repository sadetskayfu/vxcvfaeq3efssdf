import * as React from 'react'
import { useAtomValue } from 'jotai';
import { Ellipse, Rect } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { nodeCustomizationStore } from '../../../node-customization';
import { transformerStore } from '../../../transformer';
import { getLineDash, isShapeNode } from '../../helpers';
import { nodesStore } from '../../model';

export function ShapeBorder({ id }: { id: string }) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const isShape = isShapeNode(node);
	const forceUpdate = useAtomValue(transformerStore.forceUpdateOnTransform(id));

	const { nodeRefs } = useBoardContext();

	const nodeRef = nodeRefs.current.get(id);
	const scaleX = nodeRef ? nodeRef.scaleX() : 1;
	const scaleY = nodeRef ? nodeRef.scaleY() : 1;

	const strokeColor = useAtomValue(
		nodeCustomizationStore.getColor({
			value: isShape ? node.strokeColor : null,
			opacity: isShape ? node.strokeOpacity : 1,
		})
	);

	React.useEffect(() => {

	}, [forceUpdate])

	if (!isShape || node.strokeColor === null) {
		return null;
	}

	switch (node.type) {
		case 'Rectangle':
            const width = node.width * scaleX
            const height = node.height * scaleY
            const strokeWidth = Math.min(node.strokeWidth, Math.min(width / 2, height / 2))

			return (
				<Rect
					width={node.width * scaleX - strokeWidth}
					height={node.height * scaleY - strokeWidth}
					x={strokeWidth / 2 / scaleX}
					y={strokeWidth / 2 / scaleY}
					scaleX={1 / scaleX}
					scaleY={1 / scaleY}
					stroke={strokeColor}
					strokeWidth={strokeWidth}
					cornerRadius={node.cornerRadius.map(value => Math.max(value - node.strokeWidth / 2, 0))}
					dash={getLineDash(node.strokeStyle, node.strokeWidth)}
					listening={false}
				/>
			);
		case 'Ellipse':
            const radiusX = node.radiusX * scaleX
            const radiusY = node.radiusY * scaleY
            const ellipseStrokeWidth = Math.min(node.strokeWidth, Math.min(radiusX, radiusY))

			return (
				<Ellipse
                    x={node.radiusX}
                    y={node.radiusY}
					radiusX={radiusX - ellipseStrokeWidth / 2}
					radiusY={radiusY - ellipseStrokeWidth / 2}
					scaleX={1 / scaleX}
					scaleY={1 / scaleY}
					stroke={strokeColor}
					strokeWidth={ellipseStrokeWidth}
					dash={getLineDash(node.strokeStyle, node.strokeWidth)}
					listening={false}
				/>
			);
		default:
			return null;
	}
}
