import { Text } from 'slate';
import type { EditableValue, Marks } from '../editable-types';
import type { Descendant } from 'slate';

function addMarksToNode(node: Descendant, marks: Marks): Descendant {
	if (Text.isText(node)) {
		return { ...node, ...marks };
	}

	return {
		...node,
		children: node.children.map(child => addMarksToNode(child, marks)),
	};
}

export function addMarks(value: EditableValue, marks: Marks): EditableValue {
	return value.map(node => addMarksToNode(node, marks));
}
