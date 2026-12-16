import * as React from 'react';
import { mergeProps, useRender } from '@base-ui/react';
import { Editor } from 'slate';
import { useSlate } from 'slate-react';
import { isActive } from '../helpers/is-active';
import type { ComponentRenderFn, HTMLProps } from '@base-ui/react';

export function EditableColorButton({
	ref,
	render,
	format,
	colorValue,
	colorHex,
	...otherProps
}: EditableColorButton.Props) {
	const editor = useSlate();
	const active = isActive(editor, colorValue, format);

	const state: EditableColorButton.State = React.useMemo(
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
					Editor.addMark(
						editor,
						format === 'highlight-color' ? 'highlightColor' : format,
						colorValue
					);
				},
			},
			otherProps
		),
	});

	return element;
}

export namespace EditableColorButton {
	export type State = {
		active: boolean;
	};
	export type Props = React.ComponentProps<'button'> & {
		colorValue: number;
		colorHex: string | undefined;
		format: 'color' | 'highlight-color';
		render?:
			| React.ReactElement<unknown, string | React.JSXElementConstructor<any>>
			| ComponentRenderFn<Omit<HTMLProps, 'color'>, State>;
	};
}
