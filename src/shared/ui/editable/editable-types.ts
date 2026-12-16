import { z } from 'zod';
import type { BaseEditor, Descendant } from 'slate';
import type { ReactEditor } from 'slate-react';

export const FONT_STYLE_VALUES = ['bold', 'italic', 'underline', 'strikethrough'] as const;
export const LIST_TYPES = ['numbered-list', 'bulleted-list'] as const;

export const FontStyleSchema = z.enum(FONT_STYLE_VALUES);
export const ListTypeSchema = z.enum(LIST_TYPES);

export type FontStyleType = z.infer<typeof FontStyleSchema>;
export type ListType = z.infer<typeof ListTypeSchema>;

const MarksSchema = z.object({
	bold: z.boolean().optional(),
	italic: z.boolean().optional(),
	underline: z.boolean().optional(),
	strikethrough: z.boolean().optional(),
	color: z.number().optional(),
	highlightColor: z.number().optional(),
});
export const TextSchema = z.object({
	...MarksSchema.shape,
	text: z.string(),
});

export type Marks = z.infer<typeof MarksSchema>;
export type MarkKey = keyof Marks;
export type Text = z.infer<typeof TextSchema>;

type ParagraphElement = {
	type: 'paragraph';
	children: Descendant[];
};
type BulletedListElement = {
	type: 'bulleted-list';
	children: Descendant[];
};
type NumberedListElement = {
	type: 'numbered-list';
	children: Descendant[];
};
type ListItemElement = {
	type: 'list-item';
	children: Descendant[];
};
export type Element =
	| ParagraphElement
	| BulletedListElement
	| NumberedListElement
	| ListItemElement;

export const ElementSchema: z.ZodType<Element> = z.union([
	z.object({
		type: z.literal('paragraph'),
		children: z.array(z.lazy(() => DescendantSchema)),
	}),
	z.object({
		type: z.literal('bulleted-list'),
		children: z.array(z.lazy(() => DescendantSchema)),
	}),
	z.object({
		type: z.literal('numbered-list'),
		children: z.array(z.lazy(() => DescendantSchema)),
	}),
	z.object({
		type: z.literal('list-item'),
		children: z.array(z.lazy(() => DescendantSchema)),
	}),
]);

const DescendantSchema: z.ZodType<Descendant> = z.union([TextSchema, z.lazy(() => ElementSchema)]);

export const EditableValueSchema = z.array(DescendantSchema);

export type EditableValue = z.infer<typeof EditableValueSchema>;
export type ElementType = Element['type'];
export type CustomEditor = BaseEditor & ReactEditor;
export type ElementFormat = Exclude<ElementType, 'paragraph' | 'list-item'> | FontStyleType;

export const INITIAL_EDITABLE_VALUE: EditableValue = [
	{ type: 'paragraph', children: [{ text: '' }] },
];

declare module 'slate' {
	interface CustomTypes {
		Text: Text;
		Element: Element;
		Editor: CustomEditor;
	}
}
