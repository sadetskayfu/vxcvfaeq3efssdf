import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { BASE_NODE_CORNER_RADIUS } from '@/features/board/model/nodes';
import { FONT_FAMILY } from '@/shared/lib/font-manager';
import type {
	DefaultNodeStyles,
	DefaultNodeStylesKey,
	NodeStylesMap,
} from '@/features/board/model/nodes';
import type { Atom } from 'jotai';

export const DEFAULT_NODE_STYLES: DefaultNodeStyles = {
	figure: {
		fillColor: null,
		strokeColor: 1,
		strokeStyle: 'solid',
		strokeWidth: 1,
		opacity: 1,
		cornerRadius: BASE_NODE_CORNER_RADIUS,
		fontFamily: FONT_FAMILY.ShantellSans,
		fontSize: 16,
		fontColor: 1,
		lineHeight: 1.5,
		textAlignX: 'center',
		textAlignY: 'middle',
		paddingX: 0,
		paddingY: 0,
	},
	text: {
		opacity: 1,
		fontColor: 1,
		fontFamily: FONT_FAMILY.ShantellSans,
		fontSize: 16,
		textAlignX: 'center',
		lineHeight: 1.5,
	},
	line: {
		opacity: 1,
		fillColor: 1,
		strokeColor: 1,
		strokeStyle: 'solid',
		strokeWidth: 1,
		rounded: true,
		closed: false,
		startHead: 'void',
		endHead: 'void',
		subType: 'straight',
	},
	connectionLine: {
		opacity: 1,
		strokeColor: 1,
		strokeStyle: 'solid',
		strokeWidth: 1,
		rounded: true,
		startHead: 'void',
		endHead: 'arrow',
		subType: 'curved',
	},
	frame: {
		clipped: true,
		fillColor: null,
	},
	section: {
		clipped: true,
		fillColor: null,
		strokeStyle: 'solid',
		strokeWidth: 1,
		strokeColor: 1,
		opacity: 1,
		cornerRadius: BASE_NODE_CORNER_RADIUS,
	},
	image: {
		cornerRadius: BASE_NODE_CORNER_RADIUS,
		opacity: 1,
	},
} as const;

export const defaultNodeStylesAtom = atom<DefaultNodeStyles>(DEFAULT_NODE_STYLES);

export const getDefaultNodeStylesByKey = atomFamily((key: DefaultNodeStylesKey) =>
	atom(get => {
		return get(defaultNodeStylesAtom)[key];
	})
) as <K extends DefaultNodeStylesKey>(key: K) => Atom<NodeStylesMap[K]>;
