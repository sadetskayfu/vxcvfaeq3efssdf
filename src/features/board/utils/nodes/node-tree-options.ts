import type { MyNode } from '../../model/nodes';
import type { TreeOptions } from '../../modules/hierarchy';

export const nodeTreeOptions: TreeOptions<MyNode> = {
	kind: n => (n.type === 'frame' ? 'section' : 'leaf'),
	localBox: n => {
		if (n.type === 'line') {
			const xs = n.points.map(p => p.x);
			const ys = n.points.map(p => p.y);
			return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
		}
		const {
			x,
			y,
			width,
			height,
			rotation = 0,
		} = n as { x: number; y: number; width: number; height: number; rotation?: number };
		const r = (rotation * Math.PI) / 180;
		const c = Math.cos(r);
		const s = Math.sin(r);
		const pts = [
			[0, 0],
			[width, 0],
			[width, height],
			[0, height],
		].map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
		return {
			x0: Math.min(...pts.map(p => p[0])),
			y0: Math.min(...pts.map(p => p[1])),
			x1: Math.max(...pts.map(p => p[0])),
			y1: Math.max(...pts.map(p => p[1])),
		};
	},
};
