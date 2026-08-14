import * as React from 'react';
import { mergeProps, useRender } from '@base-ui/react';
import { Editor } from 'slate';
import { useSlate } from 'slate-react';
import { Icon } from '@/shared/ui/icons';
import { isActive } from '../helpers/is-active';
import { HOTKEYS } from '../hotkeys';
import type { FontStyleType } from '../editable-types';
import type { ComponentRenderFn, HTMLProps } from '@base-ui/react';

export function EditableFontStyleButton({
	ref,
	render,
	format,
	...otherProps
}: EditableMarkButton.Props) {
	const editor = useSlate();
	const active = isActive(editor, format, 'font-style');

	const state: EditableMarkButton.State = React.useMemo(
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
				'aria-keyshortcuts': HOTKEYS[format].text,
				onClick: () => {
					if (active) {
						Editor.removeMark(editor, format);
					} else {
						Editor.addMark(editor, format, true);
					}
				},
				children: (
					<React.Fragment>
						{format === 'bold' && <Icon.Bold />}
						{format === 'italic' && <Icon.Italic />}
						{format === 'underline' && <Icon.Underline />}
						{format === 'strikethrough' && <Icon.Strikethrough />}
					</React.Fragment>
				),
			},
			otherProps
		),
	});

	return element;
}

export namespace EditableMarkButton {
	export type State = {
		active: boolean;
	};
	export type Props = React.ComponentProps<'button'> & {
		format: FontStyleType;
		render?:
			| React.ReactElement<unknown, string | React.JSXElementConstructor<any>>
			| ComponentRenderFn<Omit<HTMLProps, 'color'>, State>;
	};
}
