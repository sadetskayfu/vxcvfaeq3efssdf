import type { FontStyleType } from './editable-types';
import type { ApplyHotkeyParams } from '@/shared/helpers';

export const HOTKEYS: Record<FontStyleType, ApplyHotkeyParams & { text: string }> = {
	bold: {
		code: 'KeyB',
		meta: true,
		text: 'ctrl+b',
	},
	italic: {
		code: 'KeyI',
		meta: true,
		text: 'ctrl+i',
	},
	underline: {
		code: 'KeyU',
		meta: true,
		text: 'ctrl+u',
	},
	strikethrough: {
		code: 'KeyF',
		meta: true,
		text: 'ctrl+f',
	},
};
