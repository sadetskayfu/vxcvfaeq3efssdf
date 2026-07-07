import * as React from 'react';
import { useAtom } from 'jotai';
import { Arrow, Ellipse, Line, Rect } from 'react-konva';
import { boardStore } from '../model/board';
import { nodeManagerStore } from '../model/node-manager';

export const CreationRect = React.memo(function CreationRect() {
	const [mode] = useAtom(boardStore.modeAtom);
	const [selectionRect] = useAtom(nodeManagerStore.selectionRectAtom);
	const [isCreatingFromSelection] = useAtom(nodeManagerStore.isCreatingFromSelectionAtom);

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
		stroke: 'rgba(129, 140, 248, 1)',
		strokeWidth: 2,
		strokeScaleEnabled: false,
		fill: 'rgba(129, 140, 248, 0.2)',
	};

	const lineProps = {
		points: [selectionRect.x1, selectionRect.y1, selectionRect.x2, selectionRect.y2],
		stroke: 'rgba(129, 140, 248, 1)',
		strokeWidth: 2,
		dash: [4, 4],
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
