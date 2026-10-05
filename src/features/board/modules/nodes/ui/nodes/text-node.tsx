import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Group } from 'react-konva';
import { useBoardContext } from '@/features/board/board-context';
import { myBoardsStore } from '@/features/my-boards';
import { serializeText } from '@/shared/ui/editable';
import { nodeCustomizationStore } from '../../../node-customization';
import { transformerStore } from '../../../transformer';
import { isTextNode } from '../../helpers';
import { nodesStore, TEXT_LINE_HEIGHT } from '../../model';
import { RichText } from './rich-text';
import type { ColorValue } from '../../../node-customization';
import type { NodeProps } from './node-props';

export const TextNode = React.memo(function TextNode({ id, ...otherProps }: NodeProps) {
	const node = useAtomValue(nodesStore.getNodeById(id));
	const colors = useAtomValue(myBoardsStore.boardColorsAtom);
	const isEditing = useAtomValue(nodeCustomizationStore.isNodeEditing(id));
	const forceUpdate = useAtomValue(transformerStore.forceUpdateOnTransform(id));

	const isText = isTextNode(node);

	const { nodeRefs, setNodeRef, selectionOverlayRefs } = useBoardContext();

	const nodeRef = nodeRefs.current.get(id);
	const overlayRef = selectionOverlayRefs.current.get(id);
	const scaleX = nodeRef ? nodeRef.scaleX() : 1;
	const scaleY = nodeRef ? nodeRef.scaleY() : 1;
	const width = isText ? node.width * scaleX : 0;

	function getHexColor(value: ColorValue | null) {
		if (value) {
			return colors[value].hex;
		}

		return undefined;
	}

	const html = React.useMemo(() => {
		if (!isText) {
			return '';
		}

		return `
            <div style="
				display: flex;
                flex-direction: column;
                font-size: ${node.fontSize * scaleY}px; 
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
	}, [node, colors, scaleY, forceUpdate]);

	const updateOverlay = React.useCallback(
		(height: number) => {
			if (overlayRef) {
				overlayRef.height(height);
			}
		},
		[overlayRef]
	);

	if (!isText) {
		return null;
	}

	return (
		<Group
			ref={ref => setNodeRef(id, ref)}
			id={id}
			name={node.type}
			x={node.x}
			y={node.y}
			rotation={node.rotation}
			draggable={true}
			listening={isEditing ? false : true}
			{...otherProps}
		>
			<RichText
				id={id}
				width={width}
				html={html}
				scaleY={1 / scaleY}
				scaleX={1 / scaleX}
				editing={isEditing}
				onTextHeightChange={updateOverlay}
			/>
		</Group>
	);
});
