import { useAtomValue } from 'jotai';
import { Rect } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { useBoardContext } from '../board-context';
import { dragStore } from '../store/drag';
import { BOARD_TOKENS } from '../tokens';
import { getNodeRect } from '../utils/nodes';

export function DropHighlight() {
	const targetId = useAtomValue(dragStore.dropTargetIdAtom);

	const { theme } = useTheme();
	const { nodeRefs } = useBoardContext();

	const nodeRef = targetId ? nodeRefs.current.get(targetId) : null;

	if (!nodeRef) {
		return null;
	}

	const box = getNodeRect(nodeRef, 'stage');

	if (!box) {
		return null;
	}

	return (
		<Rect
			x={box.x}
			y={box.y}
			width={box.width}
			height={box.height}
			stroke={
				theme === 'dark'
					? BOARD_TOKENS.SelectionOverlay.Stroke_Dark
					: BOARD_TOKENS.SelectionOverlay.Stroke_Light
			}
			strokeWidth={BOARD_TOKENS.SelectionOverlay.StrokeWidth}
			listening={false}
			perfectDrawEnabled={false}
			strokeScaleEnabled={false}
		/>
	);
}
