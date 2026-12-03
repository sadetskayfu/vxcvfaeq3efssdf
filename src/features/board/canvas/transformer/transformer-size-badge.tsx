import { useAtomValue } from 'jotai';
import { useBoardContext } from '../../board-context';
import { transformerStore } from '../../store/transformer';
import { TextBadge } from '../shared/text-badge';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';

export function TransformerSizeBadge() {
	const transformerDimensions = useAtomValue(transformerStore.transformerDimensionsAtom);
	const transformerRect = useAtomValue(transformerStore.transformerRectAtom);

	const { invertRectToStage } = useBoardContext();

    const { theme } = useTheme()

	if (!transformerDimensions || !transformerRect) {
		return null;
	}

	const box = invertRectToStage(transformerRect);

	return (
		<TextBadge
			text={`${transformerDimensions.width}${'\u00D7'}${transformerDimensions.height}`}
			x={box.x + box.width / 2}
			y={box.y + box.height}
			offsetX={(textWidth, textPadding) => (textWidth + textPadding) / 2}
			offsetY={-15}
			dependency={[transformerDimensions.width, transformerDimensions.height]}
            fillColor={theme === 'dark' ? COLORS['accent-500'] : COLORS['accent-700']}
            textColor={COLORS['neutral-800']}
		/>
	);
}
