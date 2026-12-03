import { useAtomValue } from 'jotai';
import { boardStore } from '@/features/board/store/board';
import { nodeCreationStore } from '@/features/board/store/node-creation';
import { useTheme } from '@/shared/lib/theme';
import { COLORS } from '@/shared/tokens/colors';
import { FigurePlaceholder } from './figure-placeholder';
import { LinePlaceholder } from './line-placeholder';
import { TextPlaceholder } from './text-placeholder';

export function NodePlaceholder() {
	const boardMode = useAtomValue(boardStore.boardModeAtom);
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const isFigureCreatingFromRect = useAtomValue(nodeCreationStore.isFigureCreatingFromRectAtom);
	const isLineCreatingFromRect = useAtomValue(nodeCreationStore.isLineCreatingFromRectAtom);
	const isTextCreatingFromRect = useAtomValue(nodeCreationStore.isTextCreatingFromRectAtom);

	const { theme } = useTheme();

	const strokeColor = theme === 'dark' ? COLORS['accent-500'] : COLORS['accent-700'];
	const fillColor = theme === 'dark' ? COLORS['accent-500/10'] : COLORS['accent-700/10'];

	if (!creationRect) {
		return null;
	}

	if (boardMode === 'figure-creation' && isFigureCreatingFromRect) {
		return <FigurePlaceholder strokeColor={strokeColor} fillColor={fillColor} />;
	}

	if (boardMode === 'line-creation' && isLineCreatingFromRect) {
		return <LinePlaceholder strokeColor={strokeColor} fillColor={fillColor} />;
	}

	if (boardMode === 'text-creation' && isTextCreatingFromRect) {
		return <TextPlaceholder strokeColor={strokeColor} fillColor={fillColor} />;
	}
}
