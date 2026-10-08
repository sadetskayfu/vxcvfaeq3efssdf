import type { ApplyHotkeyParams } from '@/shared/helpers';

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
	| 'paste-styles';

export const HOTKEYS: Record<Operation, ApplyHotkeyParams> = {
	selection: {
		code: 'KeyV',
		meta: false,
		shift: false,
	},
	'frame-creation': {
		code: 'KeyF'
	},
	'rectangle-creation': {
		code: 'KeyR',
	},
	'ellipse-creation': {
		code: 'KeyO',
	},
	'line-creation': {
		code: 'KeyS',
	},
	'text-creation': {
		code: 'KeyT',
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
		alt: false,
	},
	'paste-nodes': {
		code: 'KeyV',
		meta: true,
		alt: false,
	},
	'delete-nodes': {
		key: 'Delete',
	},
	'copy-styles': {
		code: 'KeyC',
		meta: true,
		alt: true,
	},
	'paste-styles': {
		code: 'KeyV',
		meta: true,
		alt: true,
	},
};
