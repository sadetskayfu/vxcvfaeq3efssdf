import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTheme } from '@/shared/lib/theme';
import { useBoardContext } from '../../board-context';
import { nodesStore } from '../../store/nodes';
import { selectionStore } from '../../store/selection';
import { BOARD_TOKENS } from '../../tokens';
import { getLineTension, isNodeSupportsRotation } from '../../utils/nodes';
import { SelectionLineOverlay } from './selection-line-overlay';
import { SelectionOverlay } from './selection-overlay';

export const SelectionOverlayList = React.memo(function SelectionOverlayList() {
	const tree = useAtomValue(nodesStore.nodeTreeAtom);
	const candidateIds = useAtomValue(selectionStore.candidateNodeIdsAtom);
	const selectedIds = useAtomValue(nodesStore.selectedNodeIdsAtom);

	const resolvedIds = [...new Set([...candidateIds, ...selectedIds])];

	const { setNodeSelectionOverlayRef } = useBoardContext();
	const { theme } = useTheme();

	const strokeColor =
		theme === 'dark'
			? BOARD_TOKENS.SelectionOverlay.Stroke_Dark
			: BOARD_TOKENS.SelectionOverlay.Stroke_Light;

	return (
		<React.Fragment>
			{resolvedIds.map(id => {
				const node = tree.node(id);
				const offset = tree.originOf(id);

				if (!node) {
					return null;
				}

				switch (node.type) {
					case 'figure':
					case 'frame':
					case 'image':
						return (
							<SelectionOverlay
								key={node.id}
								id={node.id}
								x={node.x + offset.x}
								y={node.y + offset.y}
								width={node.width}
								height={node.height}
								rotation={isNodeSupportsRotation(node) ? node.rotation : 0}
								strokeColor={strokeColor}
								strokeWidth={BOARD_TOKENS.SelectionOverlay.StrokeWidth}
								setRef={setNodeSelectionOverlayRef}
							/>
						);
					case 'line':
						return (
							<SelectionLineOverlay
								key={node.id}
								id={node.id}
								points={node.points}
								x={offset.x}
								y={offset.y}
								strokeColor={strokeColor}
								strokeWidth={BOARD_TOKENS.SelectionOverlay.StrokeWidth}
								tension={getLineTension(node)}
								closed={node.styles.closed}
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
