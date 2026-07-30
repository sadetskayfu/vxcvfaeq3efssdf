import * as React from 'react';
import { useAtom } from 'jotai';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { TooltipGroup } from '@/shared/ui/tooltip';
import { backgroundStore } from '../../background';
import { nodeSelectionStore } from '../../node-selection';
import { nodesStore } from '../../nodes';
import { LineStrokePopover } from './line-stroke-popover/line-stroke-popover';
import { ShapeColorPopover } from './shape-color-popover';
import { ShapeStrokePopover } from './shape-stroke-popover';

export function NodeCustomizationToolbar() {
	const [isBackgroundDragging] = useAtom(backgroundStore.isBackgroundDraggingAtom);
	const [isBackgroundDraggingAnimation] = useAtom(
		backgroundStore.isBackgroundDraggingAmimationAtom
	);
	const [isNodesDragging] = useAtom(nodesStore.isNodesDraggingAtom);
	const [isNodesTransformating] = useAtom(nodesStore.isNodesTransformatingAtom);
	const [transformerRect] = useAtom(nodesStore.transformerRectAtom);
	const [hasSelectedShape] = useAtom(nodeSelectionStore.hasSelectedShape);
	const [hasSelectedLine] = useAtom(nodeSelectionStore.hasSelectedLine);

	const anchorRef = React.useRef<HTMLDivElement>(null);

	const isOpen = Boolean(
		transformerRect &&
		!isNodesDragging &&
		!isNodesTransformating &&
		!isBackgroundDragging &&
		!isBackgroundDraggingAnimation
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
					className="p-2 flex"
					anchor={anchorRef}
					side="top"
					sideOffset={60}
					sticky={true}
					data-instant
				>
					<TooltipGroup>
						{hasSelectedLine && (
							<div className="flex gap-x-1">
								<LineStrokePopover />
							</div>
						)}
						{hasSelectedLine && hasSelectedShape && (
							<Separator className="mx-4" orientation="vertical" />
						)}
						{hasSelectedShape && (
							<div className="flex gap-x-1">
								<ShapeColorPopover />
								<ShapeStrokePopover />
							</div>
						)}
					</TooltipGroup>
				</Popover.Popup>
			)}
		</Popover.Root>
	);
}
