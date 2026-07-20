import type { Rect } from '../types';
import type { GroupSnapPoint } from './types';

export function getGroupSnapPoints(rect: Rect): GroupSnapPoint[] {
	return [
		{
			pos: 'top-left',
			x: rect.x,
			y: rect.y,
		},
		{
			pos: 'top-center',
			x: rect.x + rect.width / 2,
			y: rect.y,
		},
		{
			pos: 'top-right',
			x: rect.x + rect.width,
			y: rect.y,
		},
		{
			pos: 'bottom-left',
			x: rect.x,
			y: rect.y + rect.height,
		},
		{
			pos: 'bottom-center',
			x: rect.x + rect.width / 2,
			y: rect.y + rect.height,
		},
		{
			pos: 'bottom-right',
			x: rect.x + rect.width,
			y: rect.y + rect.height,
		},
		{
			pos: 'middle-left',
			x: rect.x,
			y: rect.y + rect.height / 2,
		},
		{
			pos: 'middle-right',
			x: rect.x + rect.width,
			y: rect.y + rect.height / 2,
		},
	];
}
