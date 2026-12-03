import type { FrameNode, MyNode } from '../../model/nodes';

export function isFrameNode(node: MyNode | null | undefined): node is FrameNode {
	return Boolean(node && node.type === 'frame');
}
