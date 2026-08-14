import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { isEqual } from 'lodash';
import { createPortal } from 'react-dom';
import { cn } from 'tailwind-variants';
import { myBoardsStore } from '@/features/my-boards';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { Editable } from '@/shared/ui/editable';
import { TooltipGroup } from '@/shared/ui/tooltip';
import { useBoardContext } from '../board-context';
import { backgroundStore } from '../modules/background';
import {
	EditableFontStylePopover,
	EditableTextColorPopover,
	EditableTextHighlightColorPopover,
	getShapeTextPadding,
	nodeCustomizationStore,
} from '../modules/node-customization';
import {
	isKonvaGroup,
	isNodeSupportsText,
	isShapeNode,
	isTextNode,
	nodesStore,
	TEXT_LINE_HEIGHT,
} from '../modules/nodes';
import type { ColorValue } from '../modules/node-customization';
import type { EditableValue } from '@/shared/ui/editable/editable-types';
import type Konva from 'konva';

export function NodesEditableText() {
	const nodeId = useAtomValue(nodeCustomizationStore.editableNodeIdAtom);
	const node = useAtomValue(nodesStore.getNodeById(nodeId));
	const zoom = useAtomValue(backgroundStore.zoomAtom);
	const bgPosition = useAtomValue(backgroundStore.backgroundPositionAtom);
	const colors = useAtomValue(myBoardsStore.boardColorsAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);
	const setBackgroundPosition = useSetAtom(backgroundStore.backgroundPositionAtom);
	const fontSectionPortalTarget = useAtomValue(nodeCustomizationStore.fontSectionPortalTargetAtom);

	const { nodeRefs, editableRef } = useBoardContext();

	const nodeIdRef = React.useRef<string | null>(null);
	const initialTextRef = React.useRef<EditableValue | null>(null);
	const textRef = React.useRef<EditableValue | null>(null);
	const nodeRef = nodeId ? nodeRefs.current.get(nodeId) : null;

	let contentRef: Konva.Node | undefined;

	if (nodeId && node && isNodeSupportsText(node)) {
		if (isKonvaGroup(nodeRef)) {
			contentRef =
				node.type === 'Text'
					? nodeRef.findOne(`#${nodeId}__text`)
					: nodeRef.findOne(`#${nodeId}__shape`);
		}
	}

	const getColorHex = useStableCallback((value: ColorValue | null) => {
		if (value) {
			return colors[value].hex;
		}

		return undefined;
	});

	React.useEffect(() => {
		const id = nodeIdRef.current;
		const text = textRef.current;

		if (id && text !== null) {
			const initialText = initialTextRef.current;
			const isTextEqual = isEqual(text, initialText);

			if (!isTextEqual) {
				updateNodes({
					nodes: prev =>
						prev.map(node => {
							if (node.id === id && isNodeSupportsText(node)) {
								return { ...node, text: [...text] };
							}
							return node;
						}),
				});
			}

			nodeIdRef.current = null;
			textRef.current = null;
			initialTextRef.current = null;
		}

		if (nodeId && node && isNodeSupportsText(node)) {
			nodeIdRef.current = nodeId;
			initialTextRef.current = node.text;
		}
	}, [nodeId]);

	if (!node || !contentRef || !nodeRef || !isNodeSupportsText(node)) {
		return null;
	}

	const width = contentRef.width() * zoom;
	const height = contentRef.height() * zoom;
	const x = nodeRef.x() * zoom + bgPosition.x;
	const y = nodeRef.y() * zoom + bgPosition.y;
	const rotation = nodeRef.rotation();
	const strokeWidth = isShapeNode(node) ? node.strokeWidth * zoom : 0;

	return (
		<Editable
			ref={editableRef}
			initialValue={node.text}
			onChange={value => {
				textRef.current = value;
			}}
			getColorHex={getColorHex}
			onScrollSelectionIntoView={(offsetX, offsetY) => {
				setBackgroundPosition(prev => ({ x: prev.x - offsetX, y: prev.y - offsetY }));
			}}
			className={cn(
				'absolute left-0 top-0 text-center origin-top-left flex flex-col justify-start',
				isShapeNode(node) && 'outline-none',
				isTextNode(node) && 'outline-2 outline-white -outline-offset-1',
				isShapeNode(node) && node.verticalTextAlign === 'top' && 'justify-start',
				isShapeNode(node) && node.verticalTextAlign === 'middle' && 'justify-center',
				isShapeNode(node) && node.verticalTextAlign === 'bottom' && 'justify-end',
				node.horizontalTextAlign === 'left' && 'text-left',
				node.horizontalTextAlign === 'center' && 'text-center',
				node.horizontalTextAlign === 'right' && 'text-right',
				node.horizontalTextAlign === 'justify' && 'text-justify'
			)}
			style={{
				width,
				height: isShapeNode(node) ? height : undefined,
				transform: `translateX(${x}px) translateY(${y}px) rotateZ(${rotation}deg)`,
				paddingBlock: isTextNode(node) ? '0px' : getShapeTextPadding(height, strokeWidth, 5 * zoom) + 'px',
				paddingInline: isTextNode(node) ? '0px' : getShapeTextPadding(width, strokeWidth, 5 * zoom) + 'px',
				fontSize: node.fontSize * zoom + 'px',
				fontFamily: node.fontFamily,
				lineHeight: TEXT_LINE_HEIGHT,
				color: getColorHex(node.fontColor),
			}}
		>
			{fontSectionPortalTarget &&
				createPortal(
					<React.Fragment>
						<TooltipGroup>
							<EditableTextColorPopover />
							<EditableTextHighlightColorPopover />
							<EditableFontStylePopover />
						</TooltipGroup>
					</React.Fragment>,
					fontSectionPortalTarget
				)}
		</Editable>
	);
}
