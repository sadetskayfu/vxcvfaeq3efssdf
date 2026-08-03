import * as React from 'react';
import { useAtomValue } from 'jotai';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { TooltipGroup } from '@/shared/ui/tooltip';
import { backgroundStore } from '../modules/background';
import {
	LineStrokePopover,
	ShapeColorPopover,
	ShapeStrokePopover,
} from '../modules/node-customization';
import { nodeSelectionStore } from '../modules/node-selection';
import { nodesStore } from '../modules/nodes';
import { transformerStore } from '../modules/transformer';
import { NodesMenu } from './nodes-menu';

export function NodesToolbar() {
	const isBackgroundDragging = useAtomValue(backgroundStore.isBackgroundDraggingAtom);
	const isBackgroundDragAnimating = useAtomValue(backgroundStore.isBackgroundDragAnimatingAtom);
	const isNodesDragging = useAtomValue(nodesStore.isNodesDraggingAtom);
	const isNodesTransformating = useAtomValue(nodesStore.isNodesTransformatingAtom);
	const transformerRect = useAtomValue(transformerStore.transformerRectAtom);
	const hasSelectedShape = useAtomValue(nodeSelectionStore.hasSelectedShape);
	const hasSelectedLine = useAtomValue(nodeSelectionStore.hasSelectedLine);

	const anchorRef = React.useRef<HTMLDivElement>(null);
	const popupRef = React.useRef<HTMLDivElement>(null);

	const isOpen = Boolean(
		transformerRect &&
		!isNodesDragging &&
		!isNodesTransformating &&
		!isBackgroundDragging &&
		!isBackgroundDragAnimating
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
						{hasSelectedLine && (
							<div className="flex gap-x-1">
								<LineStrokePopover anchor={popupRef} />
							</div>
						)}
						{hasSelectedLine && hasSelectedShape && (
							<Separator className="mx-4" orientation="vertical" />
						)}
						{hasSelectedShape && (
							<div className="flex gap-x-1">
								<ShapeColorPopover anchor={popupRef} />
								<ShapeStrokePopover anchor={popupRef} />
							</div>
						)}
						<Separator className="mx-2" orientation="vertical" />
						<NodesMenu anchor={popupRef} />
					</TooltipGroup>
				</Popover.Popup>
			)}
		</Popover.Root>
	);
}
