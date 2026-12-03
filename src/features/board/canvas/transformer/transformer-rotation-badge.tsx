import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';
import { transformerStore } from '../../store/transformer';
import { TextBadge } from '../shared/text-badge';

export function TransformerRotationBadge() {
	const transformerRect = useAtomValue(transformerStore.transformerRectAtom);
	const rotation = useAtomValue(transformerStore.transformerRotationAtom);

	const { invertRectToStage } = useBoardContext();

	const { theme } = useTheme();

	if (!transformerRect || rotation === null) {
		return null;
	}

	const box = invertRectToStage(transformerRect);

	return (
		<TextBadge
			text={`${rotation}${'\u00B0'}`}
			x={box.x + box.width / 2}
			y={box.y + box.height}
			offsetX={(textWidth, textPadding) => (textWidth + textPadding) / 2}
			offsetY={-15}
			dependency={[rotation]}
			paddingX={20}
			fillColor={theme === 'dark' ? COLORS['accent-500'] : COLORS['accent-700']}
			textColor={COLORS['neutral-800']}
		/>
	);
}
