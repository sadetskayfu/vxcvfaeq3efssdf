import * as React from 'react';
import { isMetaKey } from './is-meta-key';

export type ApplyHotkeyParams = {
	key?: string;
	key2?: string;
	code?: string;
	code2?: string;
	shift?: boolean | undefined;
	meta?: boolean | undefined;
	alt?: boolean | undefined;
};

export function applyHotkey(
	event: KeyboardEvent | React.KeyboardEvent,
	fn: Function,
	{ key, code, key2, code2, shift, meta, alt }: ApplyHotkeyParams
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
		(code2 && code2 === event.key)
	) {
		event.stopPropagation()
		fn();
	}
}
