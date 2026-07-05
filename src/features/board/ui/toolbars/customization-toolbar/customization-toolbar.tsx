import { useAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { nodeSelectionStore } from '@/features/board/model/node-selection';
import { TooltipGroup } from '@/shared/ui/tooltip';
import { useBoardContext } from '../../board-context';
import { BackgroundPopover } from './background';
import { BorderPopover } from './border';

export function CustomizationToolbar() {
	const { customizationToolbarPortalTargetRef } = useBoardContext();
	const [isVisible] = useAtom(nodeSelectionStore.hasSelectedNodes);

	return (
		<div
			className={cn(
				'absolute top-5 left-1/2 -translate-x-1/2 bg-neutral-950 border border-neutral-700 p-2 flex'
			)}
		>
			<TooltipGroup>
				<div className="flex">
					<div className="flex gap-x-2">
						
						<BorderPopover />
					</div>
				</div>
				<div ref={customizationToolbarPortalTargetRef}>{/* Slot for editable toolbar */}</div>
			</TooltipGroup>
		</div>
	);
}
