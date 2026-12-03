import { platform } from '@/shared/utils';
import type { Shortcut, ShortcutParams } from './types';

type Modifier = 'meta' | 'alt' | 'shift';

const ARIA_NAMES: Record<Modifier, string> = {
	meta: platform.mac ? 'Meta' : 'Control',
	alt: 'Alt',
	shift: 'Shift',
};

const DISPLAY_NAMES: Record<Modifier, string> = platform.mac
	? { meta: '⌘', alt: '⌥', shift: '⇧' }
	: { meta: 'Ctrl', alt: 'Alt', shift: 'Shift' };

const SPECIAL_CODES: Record<string, { aria: string; display: string }> = {
	Equal: { aria: 'Plus', display: '=' }, // или display: '+', см. ниже
	Minus: { aria: 'Minus', display: '−' },
	NumpadAdd: { aria: 'Plus', display: '+' },
	NumpadSubtract: { aria: 'Minus', display: '−' },
	Delete: { aria: 'Delete', display: 'Del' },
	Backspace: { aria: 'Backspace', display: '⌫' },
};

function normalizeMainKey(params: ShortcutParams): { aria: string; display: string } {
	if (params.code) {
		const special = SPECIAL_CODES[params.code];

		if (special) return special;

		if (params.code.startsWith('Key')) {
			const letter = params.code.slice(3);

			return { aria: letter, display: letter };
		}
		if (params.code.startsWith('Digit')) {
			const digit = params.code.slice(5);

			return { aria: digit, display: digit };
		}

		return { aria: params.code, display: params.code };
	}

	const key = params.key ?? '';

	return { aria: key, display: key };
}

export function buildShortcut(params: ShortcutParams): Shortcut {
	const activeMods: Modifier[] = [];

	if (params.meta) activeMods.push('meta');
	if (params.alt) activeMods.push('alt');
	if (params.shift) activeMods.push('shift');

	const mainKey = normalizeMainKey(params);

	const ariaParts = [...activeMods.map(m => ARIA_NAMES[m]), mainKey.aria];

	const ariaKeyshortcuts = ariaParts.join('+');
	const displayKeyshortcuts = [...activeMods.map(m => DISPLAY_NAMES[m]), mainKey.display].join(
		' + '
	);

	return { ...params, displayKeyshortcuts, ariaKeyshortcuts };
}
