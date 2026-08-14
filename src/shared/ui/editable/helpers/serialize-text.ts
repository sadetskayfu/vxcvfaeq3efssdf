import escapeHtml from 'escape-html';
import { Text } from 'slate';
import type { Descendant } from 'slate';

export function serializeText(node: Descendant, getHexColor: (colorValue: any) => string | undefined): string {
	if (Text.isText(node)) {
        if (node.text === '') return `<br/>`

		let string = escapeHtml(node.text);

		const styles: string[] = [];

		if (node.color) {
			styles.push(`color: ${getHexColor(node.color)}`);
		}

		if (node.highlightColor) {
			styles.push(`background: ${getHexColor(node.highlightColor)}`);
		}

		if (styles.length > 0) {
			string = `<span style="${styles.join('; ')}">${string}</span>`;
		}

		if (node.bold) {
			string = `<strong>${string}</strong>`;
		}
		if (node.italic) {
			string = `<em>${string}</em>`;
		}
		if (node.underline) {
			string = `<u>${string}</u>`;
		}
		if (node.strikethrough) {
			string = `<s>${string}</s>`;
		}

		return string;
	} else {
		const children = node.children.map(n => serializeText(n, getHexColor)).join('');

		switch (node.type) {
			case 'paragraph':
				return `<p>${children}</p>`;

			case 'bulleted-list':
				return `<ul>${children}</ul>`;

			case 'numbered-list':
				return `<ol>${children}</ol>`;

			case 'list-item':
				return `<li>${children}</li>`;

			default:
				return children;
		}
	}
}
