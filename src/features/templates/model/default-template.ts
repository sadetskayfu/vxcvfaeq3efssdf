import { v4 } from 'uuid';
import type { Template } from './types';

export const DEFAULT_TEMPLATE: Template = {
	id: v4(),
	name: 'My first CV',
	colors: {
		1: {
			value: 1,
			rgb: 'rgb(112, 122, 125)',
		},
		2: {
			value: 2,
			rgb: 'rgb(112, 122, 125)',
		},
		3: {
			value: 3,
			rgb: 'rgb(112, 122, 125)',
		},
		4: {
			value: 4,
			rgb: 'rgb(112, 122, 125)',
		},
		5: {
			value: 5,
			rgb: 'rgb(112, 122, 125)',
		},
		6: {
			value: 6,
			rgb: 'rgb(112, 122, 125)',
		},
		7: {
			value: 7,
			rgb: 'rgb(112, 122, 125)',
		},
		8: {
			value: 8,
			rgb: 'rgb(112, 122, 125)',
		},
		9: {
			value: 9,
			rgb: 'rgb(112, 122, 125)',
		},
	},
};
