import * as React from 'react';
import { createEditor, Editor, Transforms } from 'slate';
import { ReactEditor, Slate, Editable as SlateEditable, withReact } from 'slate-react';
import { EditableElement } from './editable-element';
import { EditableLeaf } from './editable-leaf';
import type { Descendant } from 'slate';
import type { RenderElementProps, RenderLeafProps } from 'slate-react';

export function Editable({
	children,
	ref,
	className,
	style,
	initialValue,
	onChange,
	getColorHex,
	onScrollSelectionIntoView,
}: Editable.Props) {
	const editor = React.useMemo(() => withReact(createEditor()), []);

	const renderLeaf = React.useCallback(
		(props: RenderLeafProps) => <EditableLeaf {...props} getColorHex={getColorHex} />,
		[]
	);
	const renderElement = React.useCallback(
		(props: RenderElementProps) => <EditableElement {...props} />,
		[]
	);

	React.useEffect(() => {
		const raf = requestAnimationFrame(() => {
			ReactEditor.focus(editor);

			const endPoint = Editor.end(editor, []);

			Transforms.select(editor, endPoint);
		});
		return () => cancelAnimationFrame(raf);
	}, [editor]);

	return (
		<Slate editor={editor} initialValue={initialValue} onChange={onChange}>
			{children}
			<SlateEditable
				ref={ref}
				className={className}
				style={style}
				renderLeaf={renderLeaf}
				renderElement={renderElement}
				scrollSelectionIntoView={(_, domRange) => {
					const rect = domRange.getBoundingClientRect();
					const viewportTop = 0;
					const viewportBottom = window.innerHeight;
					const viewportLeft = 0;
					const viewportRight = window.innerWidth;

					const padding = 20;

					let offsetY = 0;
					let offsetX = 0;

					if (rect.bottom > viewportBottom - padding) {
						offsetY = rect.bottom - viewportBottom + padding;
					} else if (rect.top < viewportTop + padding) {
						offsetY = viewportTop - rect.top + padding;
					}

					if (rect.right > viewportRight - padding) {
						offsetX = rect.right - viewportRight + padding;
					} else if (rect.left < viewportLeft + padding) {
						offsetX = viewportLeft - rect.left + padding;
					}

					if (offsetY > 0 || offsetX > 0) {
						onScrollSelectionIntoView?.(offsetX, offsetY);
					}	
				}}
				onKeyDown={event => {
					if (event.key !== 'Escape') {
						event.stopPropagation();
					}
				}}
			/>
		</Slate>
	);
}

export namespace Editable {
	export type Props = {
		children?: React.ReactNode;
		ref?: React.Ref<HTMLDivElement>;
		className?: string;
		style?: React.CSSProperties;
		getColorHex: (colorValue: any) => string | undefined;
		initialValue: Descendant[];
		onChange?: ((value: Descendant[]) => void) | undefined;
		onScrollSelectionIntoView?: (offsetX: number, offsetY: number) => void;
	};
}
