import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';
import { useBoardContext } from '../../board-context';
import { nodeSelectionStore } from '../../store/node-selection';
import { nodesStore } from '../../store/nodes';
import { isNodeSupportsRotation } from '../../utils/nodes';
import { SelectionLineOverlay } from './selection-line-overlay';
import { SelectionOverlay } from './selection-overlay';

export const SelectionOverlayList = React.memo(function SelectionOverlayList() {
	const selectedNodes = useAtomValue(nodesStore.getSelectedNodes);
	const candidateNodes = useAtomValue(nodeSelectionStore.getCandidateNodes);

	const nodes = candidateNodes.length > 0 ? candidateNodes : selectedNodes;

	const { setNodeSelectionOverlayRef } = useBoardContext();
	const { theme } = useTheme();

	const strokeColor = theme === 'dark' ? COLORS['accent-500'] : COLORS['accent-700'];
	const strokeWidth = 2;

	return (
		<React.Fragment>
			{nodes.map(node => {
				switch (node.type) {
					case 'figure':
					case 'frame':
					case 'image':
						return (
							<SelectionOverlay
								key={node.id}
								id={node.id}
								x={node.x}
								y={node.y}
								width={node.width}
								height={node.height}
								rotation={isNodeSupportsRotation(node) ? node.rotation : 0}
								strokeColor={strokeColor}
								strokeWidth={strokeWidth}
								setRef={setNodeSelectionOverlayRef}
							/>
						);
					case 'line':
						return (
							<SelectionLineOverlay
								key={node.id}
								id={node.id}
								points={node.points}
								strokeColor={strokeColor}
								strokeWidth={strokeWidth}
								setRef={setNodeSelectionOverlayRef}
							/>
						);
					default:
						return null;
				}
			})}
		</React.Fragment>
	);
});
