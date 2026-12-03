import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { RichText } from '../rich-text';
import { serializeText } from '@/shared/ui/editable';
import type { FigureNode } from '@/features/board/model/nodes';
import { nodesStore } from '@/features/board/store/nodes';
import { colorPresetsStore } from '@/features/board/store/color-presets';
import { isFigureNode } from '@/features/board/utils/nodes';
import { colorToCss } from '@/features/board/utils/colors';

function getFigureTextHtml(node: FigureNode, getColorCssByIndex: (index: number | null) => string | undefined) {
	return `
        <div style="
            display: flex;
            flex-direction: column;
            font-size: ${node.styles.fontSize}px; 
            font-family: ${node.styles.fontFamily};
            color: ${getColorCssByIndex(node.styles.fontColor)};
            line-height: ${node.styles.lineHeight};
            white-space: pre-wrap;
            overflow-wrap: break-word;
            text-align: ${node.styles.textAlignX}"
        >
            ${node.text.map(text => serializeText(text, getColorCssByIndex)).join('')}
        </div>
    `;
}

export function FigureText({ id }: { id: string }) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const colorPresets = useAtomValue(colorPresetsStore.colorPresetsAtom);
	const isEditing = useAtomValue(nodesStore.isNodeEditing(id));
	//const forceUpdate = useAtomValue(transformerStore.forceUpdateOnTransform(id));

	const isFigure = isFigureNode(node);

	const { nodeRefs } = useBoardContext();

	const nodeRef = nodeRefs.current.get(id);
	const scaleX = nodeRef ? nodeRef.scaleX() : 1;
	const scaleY = nodeRef ? nodeRef.scaleY() : 1;
	const width = isFigure ? node.width * scaleX : 0;
	const height = isFigure ? node.height * scaleY : 0;

	const paddingX = isFigure ? node.styles.paddingX + node.styles.strokeWidth : 0;
	const paddingY = isFigure ? node.styles.paddingY + node.styles.strokeWidth : 0;
	const containerHeight = height - paddingY * 2;
	const containerWidth = width - paddingX * 2;
	const textAlignY = isFigure ? node.styles.textAlignY : 'middle'

	const getColorCssByIndex = React.useCallback((index: number | null) => {
		if (typeof index === 'number') {
			const color = colorPresets[index]

			return colorToCss(color)
		}

		return undefined;
	}, [colorPresets])

	const getOffsetY = React.useCallback(
		(textHeight: number) => {
			if (!isFigure) {
				return 0;
			}

			switch (textAlignY) {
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
		[textAlignY, containerHeight]
	);

	const html = React.useMemo(() => {
		if (!isFigure) {
			return '';
		}

		return getFigureTextHtml(node, getColorCssByIndex);
	}, [node, colorPresets, getColorCssByIndex]);

	if (!isFigure || containerWidth < 1 || containerHeight < 1) {
		return null;
	}

	return (
		<RichText
			id={id}
			html={html}
			width={containerWidth}
			fontFamily={node.styles.fontFamily}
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
