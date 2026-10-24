import * as React from 'react';
import { Layer, Stage } from 'react-konva';
import { useWindowSize } from '@/shared/lib/window-size';
import { DrawingCursor, EraserTrail } from '../../modules/drawing';
import { SelectionRect } from '../../modules/node-selection';
import { NodePlaceholder } from '../../modules/nodes';

export const UnzoomedStage = React.memo(function UnzoomedStage() {
	const { windowWidth, windowHeight } = useWindowSize();

	return (
		<Stage
			width={windowWidth}
			height={windowHeight}
			className="absolute left-0 top-0 pointer-events-none"
		>
			<Layer listening={false}>
				<SelectionRect />
				<NodePlaceholder />
				<EraserTrail />
				<DrawingCursor />
			</Layer>
		</Stage>
	);
});
