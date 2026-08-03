import * as React from 'react';
import { Layer, Stage } from 'react-konva';
import { useWindowSize } from '@/shared/lib/window-size';
import { DrawingCursor, EraserTrail } from '../../modules/drawing';
import { SelectionRect } from '../../modules/node-selection';

export const UnzoomedStage = React.memo(function UnzoomedStage() {
	const { width, height } = useWindowSize();

	return (
		<Stage width={width} height={height} className="absolute left-0 top-0 pointer-events-none">
			<Layer listening={false}>
				<SelectionRect />
				<EraserTrail />
				<DrawingCursor />
			</Layer>
		</Stage>
	);
});
