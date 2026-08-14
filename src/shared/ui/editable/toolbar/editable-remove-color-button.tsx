import * as React from 'react';
import { mergeProps, useRender } from '@base-ui/react';
import { Editor } from 'slate';
import { useSlate } from 'slate-react';
import type { ComponentRenderFn, HTMLProps } from '@base-ui/react';

export function EditableRemoveColorButton({
	ref,
	render,
	format,
	...otherProps
}: EditableRemoveColorButton.Props) {
	const editor = useSlate();

    const marks = Editor.marks(editor);
    const active = marks ? !marks[format] : true
	const state: EditableRemoveColorButton.State = React.useMemo(
		() => ({
			active,
		}),
		[active]
	);

	const element = useRender({
		defaultTagName: 'button',
		ref,
		render,
		state,
		props: mergeProps<'button'>(
			{
				'aria-pressed': active ? 'true' : 'false',
				onClick: () => {
					Editor.removeMark(editor, format)
				},
			},
			otherProps
		),
	});

	return element;
}

export namespace EditableRemoveColorButton {
	export type State = {
		active: boolean;
	};
	export type Props = React.ComponentProps<'button'> & {
		format: 'color' | 'highlightColor';
		render?:
			| React.ReactElement<unknown, string | React.JSXElementConstructor<any>>
			| ComponentRenderFn<Omit<HTMLProps, 'color'>, State>;
	};
}
