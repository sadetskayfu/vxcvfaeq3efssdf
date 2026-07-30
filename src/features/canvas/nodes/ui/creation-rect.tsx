import * as React from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { Arrow, Ellipse, Line, Rect } from 'react-konva';
import { backgroundStore } from '../../background';
import { boardStore } from '../../board';
import { nodeCustomizationStore } from '../../node-customization';
import { nodesStore } from '../model';

export const CreationRect = React.memo(function CreationRect() {
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const [mode] = useAtom(boardStore.modeAtom);
	const [selectionRect] = useAtom(nodesStore.selectionRectAtom);
	const [isCreatingFromSelection] = useAtom(nodesStore.isCreatingFromSelectionAtom);
	const defaultLineStyles = useAtomValue(nodeCustomizationStore.defaultLineStylesAtom);

	if (!isCreatingFromSelection || !selectionRect) {
		return null;
	}

	const x = Math.min(selectionRect.x1, selectionRect.x2);
	const y = Math.min(selectionRect.y1, selectionRect.y2);
	const width = Math.abs(selectionRect.x2 - selectionRect.x1);
	const height = Math.abs(selectionRect.y2 - selectionRect.y1);

	const shapeProps = {
		x,
		y,
		width,
		height,
		stroke: 'white',
		strokeWidth: 2,
		strokeScaleEnabled: false,
		fill: 'rgba(255, 255, 255, 0.1)',
	};

	const lineProps = {
		points: [selectionRect.x1, selectionRect.y1, selectionRect.x2, selectionRect.y2],
		stroke: 'white',
		strokeWidth:
			defaultLineStyles.strokeWidth * zoom < 2 ? 2 / zoom : defaultLineStyles.strokeWidth,
	};

	return (
		<React.Fragment>
			{mode === 'rectangle-creation' && <Rect {...shapeProps} />}
			{mode === 'ellipse-creation' && (
				<Ellipse
					{...shapeProps}
					x={x + width / 2}
					y={y + height / 2}
					radiusX={width / 2}
					radiusY={height / 2}
				/>
			)}
			{mode === 'line-creation' && <Line lineCap="round" lineJoin="round" {...lineProps} />}
			{mode === 'arrow-creation' && <Arrow lineCap="round" lineJoin="round" {...lineProps} />}
		</React.Fragment>
	);
});
