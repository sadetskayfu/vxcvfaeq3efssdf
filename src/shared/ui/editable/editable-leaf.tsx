import type { RenderLeafProps } from 'slate-react';
import type { Editable } from './editable';

export function EditableLeaf({
	getColorHex,
	attributes,
	children,
	leaf,
}: RenderLeafProps & Pick<Editable.Props, 'getColorHex'>) {
	const style: React.CSSProperties = {
		color: getColorHex(leaf.color),
		background: getColorHex(leaf.highlightColor),
	};

	if (leaf.bold) {
		children = <strong>{children}</strong>;
	}

	if (leaf.italic) {
		children = <em>{children}</em>;
	}

	if (leaf.underline) {
		children = <u style={{ textDecorationColor: style.color }}>{children}</u>;
	}

	if (leaf.strikethrough) {
		children = <del style={{ textDecorationColor: style.color }}>{children}</del>;
	}

	return (
		<span style={style} {...attributes}>
			{children}
		</span>
	);
}
