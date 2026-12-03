import { buildShortcut } from '@/shared/lib/shortcuts';
import type { Shortcut } from '@/shared/lib/shortcuts';

type Operation =
	| 'selection'
	| 'rectangle-creation'
	| 'ellipse-creation'
	| 'line-creation'
	| 'text-creation'
	| 'frame-creation'
	| 'pen'
	| 'eraser'
	| 'undo'
	| 'redo'
	| 'copy-nodes'
	| 'paste-nodes'
	| 'delete-nodes'
	| 'copy-styles'
	| 'paste-styles'
	| 'zoom-in'
	| 'zoom-out'
	| 'zoom-reset';

export const BOARD_SHORTCUTS: Record<Operation, Shortcut> = {
	selection: buildShortcut({ code: 'KeyV', meta: false, shift: false }),
	'frame-creation': buildShortcut({ code: 'KeyF' }),
	'rectangle-creation': buildShortcut({ code: 'KeyR' }),
	'ellipse-creation': buildShortcut({ code: 'KeyO' }),
	'line-creation': buildShortcut({ code: 'KeyS' }),
	'text-creation': buildShortcut({ code: 'KeyT' }),
	pen: buildShortcut({ code: 'KeyQ' }),
	eraser: buildShortcut({ code: 'KeyE' }),
	undo: buildShortcut({ code: 'KeyZ', meta: true, shift: false }),
	redo: buildShortcut({ code: 'KeyZ', meta: true, shift: true }),
	'copy-nodes': buildShortcut({ code: 'KeyC', meta: true, alt: false }),
	'paste-nodes': buildShortcut({ code: 'KeyV', meta: true, alt: false }),
	'copy-styles': buildShortcut({ code: 'KeyC', meta: true, alt: true }),
	'paste-styles': buildShortcut({ code: 'KeyV', meta: true, alt: true }),
	'delete-nodes': buildShortcut({ key: 'Delete' }),
	'zoom-in': buildShortcut({ code: 'Equal', meta: true }),
	'zoom-out': buildShortcut({ code: 'Minus', meta: true }),
	'zoom-reset': buildShortcut({ code: 'Digit0', meta: true }),
};
