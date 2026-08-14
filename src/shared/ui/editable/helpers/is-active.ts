import { Editor, Node } from 'slate';
import type { CustomEditor, ElementFormat, FontStyleType,  } from '../editable-types';

export function isActive(
	editor: CustomEditor,
	format: ElementFormat | number,
	type: 'block-type' | 'font-style' | 'color' | 'highlight-color'
) {
	if (type === 'font-style' || type === 'color' || type === 'highlight-color') {
		const marks = Editor.marks(editor);

		if (type === 'font-style') {
			return marks ? marks[format as FontStyleType] === true : false;
		}
		if (type === 'color') {
			return marks ? marks['color'] === format : false;
		}
		if (type === 'highlight-color') {
			return marks ? marks['highlightColor'] === format : false;
		}
	}

	const { selection } = editor;

	if (!selection) {
		return false;
	}

	const matches = Array.from(
		Editor.nodes(editor, {
			at: Editor.unhangRange(editor, selection),
			match: node => {
				if (Node.isElement(node)) {
					if (type === 'block-type') {
						return node.type === format;
					}
				}
				return false;
			},
		})
	);

	return matches.length > 0;
}
