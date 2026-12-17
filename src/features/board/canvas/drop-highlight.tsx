import { useAtomValue } from 'jotai';
import { Rect } from 'react-konva';
import { useTheme } from '@/shared/lib/theme';
import { TOKENS } from '@/shared/tokens';
import { useBoardContext } from '../board-context';
import { transformerStore } from '../store/transformer';
import { getNodeRect } from '../utils/nodes';

export function DropHighlight() {
	const targetId = useAtomValue(transformerStore.dropTargetIdAtom);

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
			stroke={theme === 'dark' ? TOKENS.Colors.Accent_500 : TOKENS.Colors.Accent_700}
			strokeWidth={TOKENS.StrokeWidth.Base}
			listening={false}
			perfectDrawEnabled={false}
			strokeScaleEnabled={false}
		/>
	);
}
