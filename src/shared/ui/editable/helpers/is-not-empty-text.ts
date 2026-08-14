import { Text } from 'slate';
import type { Descendant } from 'slate';

export function isNotEmptyText(node: Descendant | Descendant[]): boolean {
	const nodes = Array.isArray(node) ? node : [node];

	return nodes.some(n => {
		if (Text.isText(n)) {
			return n.text.trim() !== '';
		}

		return isNotEmptyText(n.children);
	});
}
