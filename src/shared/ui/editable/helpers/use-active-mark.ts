import { Editor } from 'slate';
import { useSlate } from 'slate-react';
import type { MarkKey } from '../editable-types';

export function useActiveMark(mark: MarkKey) {
	const editor = useSlate();

	const marks = Editor.marks(editor);

	return marks ? marks[mark] : undefined;
}
