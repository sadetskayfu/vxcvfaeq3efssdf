import type { FrameNode, MyNode, SectionNode } from '../../model/nodes';

export function isParentNode(node: MyNode | null | undefined): node is SectionNode | FrameNode {
	return Boolean(node && (node.type === 'section' || node.type === 'frame'));
}
