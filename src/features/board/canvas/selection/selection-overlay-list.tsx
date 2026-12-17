import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTheme } from '@/shared/lib/theme';
import { TOKENS } from '@/shared/tokens';
import { useBoardContext } from '../../board-context';
import { nodesStore } from '../../store/nodes';
import { selectionStore } from '../../store/selection';
import { getLineTension, isNodeSupportsRotation } from '../../utils/nodes';
import { SelectionBoxOverlay } from './selection-box-overlay';
import { SelectionLineOverlay } from './selection-line-overlay';

export const SelectionOverlayList = React.memo(function SelectionOverlayList() {
	const tree = useAtomValue(nodesStore.nodeTreeAtom);
	const candidateIds = useAtomValue(selectionStore.candidateNodeIdsAtom);
	const selectedIds = useAtomValue(nodesStore.selectedNodeIdsAtom);

	const resolvedIds = [...new Set([...candidateIds, ...selectedIds])];

	const { setNodeSelectionOverlayRef } = useBoardContext();
	const { theme } = useTheme();

	const strokeColor = theme === 'dark' ? TOKENS.Colors.Accent_500 : TOKENS.Colors.Accent_700;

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
							<SelectionBoxOverlay
								key={node.id}
								id={node.id}
								x={node.x + offset.x}
								y={node.y + offset.y}
								width={node.width}
								height={node.height}
								rotation={isNodeSupportsRotation(node) ? node.rotation : 0}
								strokeColor={strokeColor}
								strokeWidth={TOKENS.StrokeWidth.Base}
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
								strokeWidth={TOKENS.StrokeWidth.Base}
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
