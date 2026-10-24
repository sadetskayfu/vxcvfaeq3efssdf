import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { TooltipGroup } from '@/shared/ui/tooltip';
import {
	FontFamilySelect,
	FontSizeInput,
	FrameColorPopover,
	LineStrokePopover,
	nodeCustomizationStore,
	TextAligmentPopover,
	TextColorPopover,
	FigureColorPopover,
	FigureStrokePopover
} from '../modules/node-customization';
import { nodeSelectionStore, SelectionFilterPopover } from '../modules/node-selection';
import { nodesStore } from '../modules/nodes';
import { panStore } from '../modules/pan';
import { transformerStore } from '../modules/transformer';
import { NodesMenu } from './nodes-menu';

export function NodesToolbar() {
	const isStageDragging = useAtomValue(panStore.isStageDraggingAtom);
	const isStageDragAnimating = useAtomValue(panStore.isStageDragAnimatingAtom);
	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransformating = useAtomValue(nodesStore.isNodesTransformatingAtom);
	const transformerRect = useAtomValue(transformerStore.transformerRectAtom);
	const hasSelectedFigure = useAtomValue(nodeSelectionStore.hasSelectedFigure);
	const hasSelectedFrame = useAtomValue(nodeSelectionStore.hasSelectedFrame);
	const hasSelectedLine = useAtomValue(nodeSelectionStore.hasSelectedLine);
	const hasSelectedDrawnLine = useAtomValue(nodeSelectionStore.hasSelectedDrawnLine);
	const hasNodeSupportsText = useAtomValue(nodeSelectionStore.hasNodeSupportsText);
	const hasEditableNode = useAtomValue(nodesStore.hasEditableNode);
	const hasDiffSelectedNodes = useAtomValue(nodeSelectionStore.hasDiffSelectedNodes);
	const setFontSectionPortalTarget = useSetAtom(nodeCustomizationStore.fontSectionPortalTargetAtom);

	const anchorRef = React.useRef<HTMLDivElement>(null);
	const popupRef = React.useRef<HTMLDivElement>(null);

	const isOpen = Boolean(
		transformerRect &&
		!isNodesDragging &&
		!isNodesTransformating &&
		!isStageDragging &&
		!isStageDragAnimating
	);

	return (
		<Popover.Root open={isOpen}>
			{transformerRect && (
				<div
					ref={anchorRef}
					className="absolute top-0 left-0 pointer-events-none"
					style={{
						width: transformerRect.width + 'px',
						height: transformerRect.height + 'px',
						translate: `${transformerRect.x}px ${transformerRect.y}px`,
					}}
				/>
			)}
			{transformerRect && (
				<Popover.Popup
					ref={popupRef}
					className="p-2 flex"
					anchor={anchorRef}
					side="top"
					sideOffset={60}
					sticky={true}
					data-instant
					initialFocus={false}
				>
					<TooltipGroup>
						{hasDiffSelectedNodes ? (
							<SelectionFilterPopover />
						) : (
							<React.Fragment>
								{hasNodeSupportsText && (
									<div className="flex gap-x-1" ref={el => setFontSectionPortalTarget(el)}>
										<FontFamilySelect />
										<Separator className="mx-2" orientation="vertical" />
										<FontSizeInput />
										<Separator className="mx-2" orientation="vertical" />
										<TextAligmentPopover />
										{!hasEditableNode && <TextColorPopover />}
									</div>
								)}

								{(hasSelectedLine || hasSelectedDrawnLine) && <LineStrokePopover />}
								{hasSelectedFrame && <FrameColorPopover />}
								{hasSelectedFigure && (
									<React.Fragment>
										<Separator className="mx-2" orientation="vertical" />
										<div className="flex gap-x-1">
											<FigureColorPopover />
											<FigureStrokePopover />
										</div>
									</React.Fragment>
								)}
							</React.Fragment>
						)}

						<Separator className="mx-2" orientation="vertical" />
						<NodesMenu anchor={popupRef} />
					</TooltipGroup>
				</Popover.Popup>
			)}
		</Popover.Root>
	);
}
