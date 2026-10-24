import type { FrameNode, Node } from '../model';

export function isFrameNode(node: Node | null | undefined): node is FrameNode {
	return Boolean(node && node.type === 'frame');
}
