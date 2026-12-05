import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Layer, Stage } from 'react-konva';
import { stageStore } from '../store/stage';
import { NodePlaceholder } from './nodes';
import { SelectionRect } from './selection';

export const UnzoomedStage = React.memo(function UnzoomedStage() {
	const stageSize = useAtomValue(stageStore.stageSizeAtom);

	return (
		<Stage
			className="absolute left-0 top-0 pointer-events-none"
			width={stageSize.width}
			height={stageSize.height}
		>
			<Layer listening={false}>
				<NodePlaceholder />
				<SelectionRect />
			</Layer>
		</Stage>
	);
});
