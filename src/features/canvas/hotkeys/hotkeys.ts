import type { HotkeyParams } from '@/shared/helpers';

type Operation =
	| 'shapes'
    | 'lines'
    | 'rectangle-creation'
    | 'ellipse-creation'
    | 'line-creation'
    | 'arrow-creation'
	| 'undo'
	| 'redo'
	| 'copy-nodes'
	| 'paste-nodes'
	| 'delete-nodes';

export const HOTKEYS: Record<Operation, HotkeyParams & { keyLabel: string }> = {
	'shapes': {
		keyLabel: 'F',
		code: 'KeyF',
	},
    'lines': {
        keyLabel: 'Q',
        code: 'KeyQ'
    },
    'rectangle-creation': {
        keyLabel: '1',
        code: 'Digit1',
    },
    'ellipse-creation': {
        keyLabel: '2',
        code: 'Digit2',
    },
    'line-creation': {
        keyLabel: '1',
        code: 'Digit1'
    },
    'arrow-creation': {
        keyLabel: '2',
        code: 'Digit2'
    },
	undo: {
		keyLabel: 'Ctrl + Z',
		code: 'KeyZ',
		meta: true,
		shift: false,
	},
	redo: {
		keyLabel: 'Ctrl + Shift + Z',
		code: 'KeyZ',
		meta: true,
		shift: true,
	},
	'copy-nodes': {
		keyLabel: 'Ctrl + C',
		code: 'KeyC',
		meta: true,
	},
	'paste-nodes': {
		keyLabel: 'Ctrl + V',
		code: 'KeyV',
		meta: true,
	},
	'delete-nodes': {
		keyLabel: 'Del',
		key: 'Delete',
	},
};
