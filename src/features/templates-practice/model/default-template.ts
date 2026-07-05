import { v4 } from 'uuid';
import type { Template } from './types';

export const DEFAULT_TEMPLATE: Template = {
	id: v4(),
	name: 'My first CV',
	colors: {
		1: {
			value: 1,
			hex: '#1E90FF',
		},
		2: {
			value: 2,
			hex: '#000080',
		},
		3: {
			value: 3,
			hex: '#8A2BE2',
		},
		4: {
			value: 4,
			hex: '#8A2BE2',
		},
		5: {
			value: 5,
			hex: '#8A2BE2',
		},
		6: {
			value: 6,
			hex: '#8A2BE2',
		},
		7: {
			value: 7,
			hex: '#8A2BE2',
		},
		8: {
			value: 8,
			hex: '#8A2BE2',
		},
		9: {
			value: 9,
			hex: '#8A2BE2',
		},
	},
};
