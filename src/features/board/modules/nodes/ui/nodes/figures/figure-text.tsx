import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import {
	getFigureTextPadding,
} from '@/features/board/modules/node-customization';
import { transformerStore } from '@/features/board/modules/transformer';
import { myBoardsStore } from '@/features/my-boards';
import { serializeText } from '@/shared/ui/editable';
import { isFigureNode } from '../../../helpers';
import { nodesStore } from '../../../model';
import { RichText } from '../rich-text';
import type { ColorValue } from '@/features/board/modules/node-customization';

export function FigureText({ id }: { id: string }) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const colors = useAtomValue(myBoardsStore.boardColorsAtom);
	const isEditing = useAtomValue(nodesStore.isNodeEditing(id));
	const forceUpdate = useAtomValue(transformerStore.forceUpdateOnTransform(id));

	const isFigure = isFigureNode(node);

	const { nodeRefs } = useBoardContext();

	const nodeRef = nodeRefs.current.get(id);
	const scaleX = nodeRef ? nodeRef.scaleX() : 1;
	const scaleY = nodeRef ? nodeRef.scaleY() : 1;
	const width = isFigure ? node.width * scaleX : 0;
	const height = isFigure ? node.height * scaleY : 0;

	const paddingX = isFigure ? getFigureTextPadding(node.strokeWidth) : 0;
	const paddingY = isFigure ? getFigureTextPadding(node.strokeWidth) : 0;
	const containerHeight = height - paddingY * 2;
	const containerWidth = width - paddingX * 2;

	function getHexColor(value: ColorValue | null) {
		if (value) {
			return colors[value].hex;
		}

		return undefined;
	}

	const getOffsetY = React.useCallback(
		(textHeight: number) => {
			if (!isFigure) {
				return 0;
			}

			switch (node.textAlignY) {
				case 'top':
					return 0;
				case 'middle':
					return Math.max((containerHeight - textHeight) / 2, 0) * -1;
				case 'bottom':
					return Math.max(containerHeight - textHeight, 0) * -1;
				default:
					return 0;
			}
		},
		[node, containerHeight]
	);

	const html = React.useMemo(() => {
		if (!isFigure) {
			return '';
		}

		return `
            <div style="
                display: flex;
                flex-direction: column;
                font-size: ${node.fontSize}px; 
                font-family: ${node.fontFamily};
                color: ${getHexColor(node.fontColor)};
                line-height: ${node.lineHeight};
                white-space: pre-wrap;
                overflow-wrap: break-word;
                text-align: ${node.textAlignX}"
            >
                ${node.text.map(text => serializeText(text, getHexColor)).join('')}
            </div>
        `;
	}, [node, colors, forceUpdate]);

	if (!isFigure || containerWidth < 1 || containerHeight < 1) {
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
