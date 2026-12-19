import { NODE_TYPE } from '../../model/nodes';
import type { DrawnLineNode, MyNode } from '../../model/nodes';
import type Konva from 'konva';

function isKonvaNode(node: unknown): node is Konva.Node {
	return typeof (node as Konva.Node)?.hasName === 'function';
}

export function isContainerNode(node: MyNode | Konva.Node | null | undefined) {
	if (!node) {
		return false;
	}

	if (isKonvaNode(node)) {
		return node.hasName(NODE_TYPE.Frame) || node.hasName(NODE_TYPE.Section);
	}

	return node.type === 'frame' || node.type === 'section';
}

export function isEditableNode(node: MyNode | Konva.Node | null | undefined) {
	if (!node) {
		return false;
	}

	if (isKonvaNode(node)) {
		return (
			node.hasName(NODE_TYPE.Figure) || node.hasName(NODE_TYPE.Text) || node.hasName(NODE_TYPE.Line)
		);
	}

	return node.type === 'figure' || node.type === 'text' || node.type === 'line';
}

export function isNodeSupportsText(node: MyNode) {
	return 'text' in node;
}

export function isNodeSupportsRounding(node: MyNode) {
	return 'cornerRadius' in node;
}

export function isNodeSupportsRotation(node: MyNode) {
	return 'rotation' in node;
}

/**
 * Линия с редактируемыми точками в координатах родителя (`line`, `connectionLine`).
 * Штрих от руки (`drawnLine`) сюда не входит: у него свои x/y/поворот/масштаб, и он трансформируется
 * как обычная фигура.
 */
export function isLineNode(
	node: MyNode
): node is Exclude<Extract<MyNode, { points: unknown }>, DrawnLineNode> {
	return 'points' in node && node.type !== 'drawnLine';
}

export function isBoxNode(
	node: MyNode
): node is MyNode & { width: number; height: number; x: number; y: number } {
	return 'width' in node && 'height' in node && 'x' in node && 'y' in node;
}

export function isNodeSupportsScale(
	node: MyNode
): node is MyNode & { scaleX: number; scaleY: number } {
	return 'scaleX' in node && 'scaleY' in node;
}
