import { Text } from 'slate';
import type { EditableValue, MarkKey } from '../editable-types';
import type { Descendant } from 'slate';

function removeMarksFromNode(node: Descendant, marks: MarkKey[]): Descendant {
	if (Text.isText(node)) {
		const result = { ...node };

		marks.forEach(mark => delete result[mark]);

		return result;
	}

	return {
		...node,
		children: node.children.map(child => removeMarksFromNode(child, marks)),
	};
}

export function removeMarks(value: EditableValue, marks: MarkKey[]): EditableValue {
	return value.map(node => removeMarksFromNode(node, marks));
}
