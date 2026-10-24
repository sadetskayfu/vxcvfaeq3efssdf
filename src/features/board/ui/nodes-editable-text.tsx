import * as React from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import Konva from 'konva';
import { isEqual } from 'lodash';
import { createPortal } from 'react-dom';
import { cn } from 'tailwind-variants';
import { myBoardsStore } from '@/features/my-boards';
import { useStableCallback } from '@/shared/hooks/use-stable-callback';
import { Editable } from '@/shared/ui/editable';
import { TooltipGroup } from '@/shared/ui/tooltip';
import { useBoardContext } from '../board-context';
import {
	EditableFontStylePopover,
	EditableTextColorPopover,
	EditableTextHighlightColorPopover,
	getFigureTextPadding,
	nodeCustomizationStore,
} from '../modules/node-customization';
import {
	isFigureNode,
	isKonvaGroup,
	isNodeSupportsText,
	isTextNode,
	nodesStore,
} from '../modules/nodes';
import { panStore } from '../modules/pan';
import { zoomStore } from '../modules/zoom';
import type { ColorValue } from '../modules/node-customization';
import type { EditableValue } from '@/shared/ui/editable/editable-types';

export function NodesEditableText() {
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const [stagePosition, setStagePosition] = useAtom(panStore.stagePositionAtom);
	const colors = useAtomValue(myBoardsStore.boardColorsAtom);
	const fontSectionPortalTarget = useAtomValue(nodeCustomizationStore.fontSectionPortalTargetAtom);
	const updateNodes = useSetAtom(nodesStore.updateNodes);

	const { nodeRefs, editableRef } = useBoardContext();

	const nodeId = useAtomValue(nodesStore.editableNodeIdAtom);
	const node = useAtomValue(nodesStore.getNodeById(nodeId));
	const nodeIdRef = React.useRef<string | null>(null);
	const initialValueRef = React.useRef<EditableValue | null>(null);
	const valueRef = React.useRef<EditableValue | null>(null);
	const textRef = React.useRef<Konva.Text | null>(null);

	React.useEffect(() => {
		let text: Konva.Text | null = null;

		if (nodeId && node && isTextNode(node)) {
			const nodeRef = nodeRefs.current.get(nodeId);

			if (isKonvaGroup(nodeRef)) {
				const konvaNode = nodeRef.findOne(`${nodeId}__text`);

				if (konvaNode instanceof Konva.Text) {
					text = konvaNode;
				}
			}
		}

		textRef.current = text;
	}, [nodeId, node]);

	React.useEffect(() => {
		const id = nodeIdRef.current;
		const initialValue = initialValueRef.current;
		const value = valueRef.current;

		if (id && value !== null) {
			if (!isEqual(value, initialValue)) {
				updateNodes({
					nodes: prev =>
						prev.map(node => {
							if (node.id === id && isNodeSupportsText(node)) {
								return { ...node, text: [...value] };
							}

							return node;
						}),
				});
			}

			nodeIdRef.current = null;
			valueRef.current = null;
			initialValueRef.current = null;
		}

		if (nodeId && node && isNodeSupportsText(node)) {
			nodeIdRef.current = nodeId;
			initialValueRef.current = node.text;
		}
	}, [nodeId]);

	const getColorHex = useStableCallback((value: ColorValue | null) => {
		if (value) {
			return colors[value].hex;
		}

		return undefined;
	});

	if (!node || !isNodeSupportsText(node)) {
		return null;
	}

	const height = isFigureNode(node)
		? node.height * zoom
		: textRef.current
			? textRef.current.height() * zoom
			: 0;
	const width = node.width * zoom;
	const x = node.x * zoom + stagePosition.x;
	const y = node.y * zoom + stagePosition.y;
	const rotation = node.rotation;
	const strokeWidth = isFigureNode(node) ? node.strokeWidth * zoom : 0;

	return (
		<Editable
			ref={editableRef}
			initialValue={node.text}
			onChange={value => {
				valueRef.current = value;
			}}
			getColorHex={getColorHex}
			onScrollSelectionIntoView={(offsetX, offsetY) => {
				setStagePosition(prev => ({ x: prev.x - offsetX, y: prev.y - offsetY }));
			}}
			className={cn(
				'absolute left-0 top-0 text-center origin-top-left flex flex-col justify-start',
				isFigureNode(node) && 'outline-none',
				isTextNode(node) && 'outline-2 outline-white -outline-offset-1',
				isFigureNode(node) && node.textAlignY === 'top' && 'justify-start',
				isFigureNode(node) && node.textAlignY === 'middle' && 'justify-center',
				isFigureNode(node) && node.textAlignY === 'bottom' && 'justify-end',
				node.textAlignX === 'left' && 'text-left',
				node.textAlignX === 'center' && 'text-center',
				node.textAlignX === 'right' && 'text-right',
				node.textAlignX === 'justify' && 'text-justify'
			)}
			style={{
				width,
				height: isFigureNode(node) ? height : undefined,
				transform: `translateX(${x}px) translateY(${y}px) rotateZ(${rotation}deg)`,
				paddingBlock: isTextNode(node) ? '0px' : getFigureTextPadding(strokeWidth) + 'px',
				paddingInline: isTextNode(node) ? '0px' : getFigureTextPadding(strokeWidth) + 'px',
				fontSize: node.fontSize * zoom + 'px',
				fontFamily: node.fontFamily,
				lineHeight: node.lineHeight,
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
