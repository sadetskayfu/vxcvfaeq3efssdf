import { useAtomValue } from 'jotai';
import { boardStore } from '@/features/board/model';
import { nodeCreationStore } from '@/features/board/modules/node-creation';
import { FigurePlaceholder } from './figure-placeholder';
import { LinePlaceholder } from './line-placeholder';
import { TextPlaceholder } from './text-placeholder';

export function NodePlaceholder() {
	const mode = useAtomValue(boardStore.modeAtom);
	const creationRect = useAtomValue(nodeCreationStore.creationRectAtom);
	const isFigureCreationFromRect = useAtomValue(nodeCreationStore.isFigureCreationFromRectAtom);
	const isLineCreationFromRect = useAtomValue(nodeCreationStore.isLineCreationFromRectAtom);
	const isTextCreationFromRect = useAtomValue(nodeCreationStore.isTextCreationFromRectAtom);

	if (!creationRect) {
		return null;
	}

	if (mode === 'figure-creation' && isFigureCreationFromRect) {
		return <FigurePlaceholder />;
	}

	if (mode === 'line-creation' && isLineCreationFromRect) {
		return <LinePlaceholder />;
	}

	if (mode === 'text-creation' && isTextCreationFromRect) {
		return <TextPlaceholder />;
	}
}
