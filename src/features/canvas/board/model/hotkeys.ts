import type { ApplyHotkeyParams } from '@/shared/helpers';

type Operation =
	| 'selection'
	| 'rectangle-creation'
	| 'ellipse-creation'
	| 'line-creation'
	| 'pen'
	| 'eraser'
	| 'undo'
	| 'redo'
	| 'copy-nodes'
	| 'paste-nodes'
	| 'delete-nodes';

export const HOTKEYS: Record<Operation, ApplyHotkeyParams> = {
	selection: {
		code: 'KeyV',
		meta: false,
		shift: false,
	},
	'rectangle-creation': {
		code: 'KeyF',
	},
	'ellipse-creation': {
		code: 'KeyO',
	},
	'line-creation': {
		code: 'KeyS',
	},
	pen: {
		code: 'KeyQ',
	},
	eraser: {
		code: 'KeyE',
	},
	undo: {
		code: 'KeyZ',
		meta: true,
		shift: false,
	},
	redo: {
		code: 'KeyZ',
		meta: true,
		shift: true,
	},
	'copy-nodes': {
		code: 'KeyC',
		meta: true,
	},
	'paste-nodes': {
		code: 'KeyV',
		meta: true,
	},
	'delete-nodes': {
		key: 'Delete',
	},
};
