import * as React from 'react';
import { Layer, Stage } from 'react-konva';
import { useWindowSize } from '@/shared/lib/window-size';
import { NodePlaceholder } from './nodes';
import { SelectionRect } from './selection';

export const UnzoomedStage = React.memo(function UnzoomedStage() {
	const { windowWidth, windowHeight } = useWindowSize();

	return (
		<Stage
			className="absolute left-0 top-0 pointer-events-none"
			width={windowWidth}
			height={windowHeight}
		>
			<Layer listening={false}>
                <NodePlaceholder />
				<SelectionRect />
			</Layer>
		</Stage>
	);
});
