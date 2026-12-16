import { ROOT_NODE_NAME } from '../../constants';
import type Konva from 'konva';

export function findRootAncestor(node: Konva.Node) {
	return node.findAncestor(`.${ROOT_NODE_NAME}`);
}
