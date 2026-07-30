import type { Node } from '@/features/canvas/nodes';

export function isShapeSupportsRounding(node: Node) {
	return 'cornerRadius' in node;
}
