import * as React from 'react';
import { useAtom } from 'jotai';
import { Arrow, Ellipse, Line, Rect } from 'react-konva';
import { boardStore } from '../../board';
import { nodesStore } from '../model';

export const CreationRect = React.memo(function CreationRect() {
	const [mode] = useAtom(boardStore.modeAtom);
	const [selectionRect] = useAtom(nodesStore.selectionRectAtom);
	const [isCreatingFromSelection] = useAtom(nodesStore.isCreatingFromSelectionAtom);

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
		fill: "rgba(255, 255, 255, 0.1)",
	};

	const lineProps = {
		points: [selectionRect.x1, selectionRect.y1, selectionRect.x2, selectionRect.y2],
		stroke: 'white',
		strokeWidth: 2,
		strokeScaleEnabled: false,
		dash: [8, 8],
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
			{mode === 'line-creation' && <Line {...lineProps} />}
			{mode === 'arrow-creation' && <Arrow {...lineProps} />}
		</React.Fragment>
	);
});
