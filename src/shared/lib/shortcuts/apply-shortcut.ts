import { isMetaKey } from './is-meta-key';
import type { ShortcutParams } from './types';

export function applyShortcut(
	event: {
		ctrlKey: boolean;
		metaKey: boolean;
		shiftKey: boolean;
		altKey: boolean;
		key?: string;
		code?: string;
	},
	callback: () => void,
	{ key, code, key2, code2, shift, meta, alt }: ShortcutParams
) {
	const isMeta = isMetaKey(event);

	if (shift === true && !event.shiftKey) {
		return;
	}
	if (shift === false && event.shiftKey) {
		return;
	}
	if (meta === true && !isMeta) {
		return;
	}
	if (meta === false && isMeta) {
		return;
	}
	if (alt === false && event.altKey) {
		return;
	}
	if (alt === true && !event.altKey) {
		return;
	}

	if (
		(key && key === event.key) ||
		(code && code === event.code) ||
		(key2 && key2 === event.key) ||
		(code2 && code2 === event.code)
	) {
		callback();
	}
}
