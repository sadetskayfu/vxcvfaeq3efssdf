import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { myBoardsStore } from '@/features/my-boards';
import { serializeText } from '@/shared/ui/editable';
import { getShapeTextPadding, nodeCustomizationStore } from '../../../node-customization';
import { transformerStore } from '../../../transformer';
import { isEllipseNode, isShapeNode } from '../../helpers';
import { nodesStore, TEXT_LINE_HEIGHT } from '../../model';
import { RichText } from './rich-text';
import type { ColorValue } from '../../../node-customization';

export function ShapeText({ id }: { id: string }) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const colors = useAtomValue(myBoardsStore.boardColorsAtom);
	const isEditing = useAtomValue(nodeCustomizationStore.isNodeEditing(id));
	const forceUpdate = useAtomValue(transformerStore.forceUpdateOnTransform(id));

	const { nodeRefs } = useBoardContext();

	const nodeRef = nodeRefs.current.get(id);
	const scaleX = nodeRef ? nodeRef.scaleX() : 1;
	const scaleY = nodeRef ? nodeRef.scaleY() : 1;
	const width = isEllipseNode(node)
		? node.radiusX * 2 * scaleX
		: isShapeNode(node)
			? node.width * scaleX
			: 0;
	const height = isEllipseNode(node)
		? node.radiusY * 2 * scaleY
		: isShapeNode(node)
			? node.height * scaleY
			: 0;
	const paddingX = isShapeNode(node) ? getShapeTextPadding(width, node.strokeWidth) : 0;
	const paddingY = isShapeNode(node) ? getShapeTextPadding(height, node.strokeWidth) : 0;
	const containerHeight = height - paddingY * 2;
	const containerWidth = width - paddingX * 2;

	function getHexColor(value: ColorValue | null) {
		if (value) {
			return colors[value].hex;
		}

		return undefined;
	}

	const getOffsetY = React.useCallback((textHeight: number) => {
		if (!isShapeNode(node)) {
			return 0
		}

		switch (node.verticalTextAlign) {
			case 'top':
				return 0;
			case 'middle':
				return Math.max((containerHeight - textHeight) / 2, 0) * -1
			case 'bottom':
				return Math.max(containerHeight - textHeight, 0) * -1;
			default:
				return 0
		}
	}, [node, containerHeight])

	const html = React.useMemo(() => {
		if (!isShapeNode(node)) {
			return '';
		}

		return `
			<div style="
				display: flex;
				flex-direction: column;
				font-size: ${node.fontSize}px; 
				font-family: ${node.fontFamily};
				color: ${getHexColor(node.fontColor)};
				line-height: ${TEXT_LINE_HEIGHT};
				white-space: pre-wrap;
				overflow-wrap: break-word;
				text-align: ${node.horizontalTextAlign}"
			>
				${node.text.map(text => serializeText(text, getHexColor)).join('')}
			</div>
		`;
	}, [node, colors, forceUpdate]);

	if (!isShapeNode(node) || containerWidth < 1 || containerHeight < 1) {
		return null;
	}

	return (
		<RichText
			id={id}
			html={html}
			width={containerWidth}
			maxHeight={containerHeight}
			x={paddingX / scaleX}
			y={paddingY / scaleY}
			scaleX={1 / scaleX}
			scaleY={1 / scaleY}
			editing={isEditing}
			listening={false}
			getOffsetY={getOffsetY}
		/>
	);

}
