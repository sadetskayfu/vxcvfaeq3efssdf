import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { ButtonProvider } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { ToggleButton } from '@/shared/ui/toggle-button';
import { Tooltip, TooltipGroup } from '@/shared/ui/tooltip';
import { boardStore } from '../../model/board';
import { nodeManagerStore } from '../../model/node-manager';
import { nodeSelectionStore } from '../../model/node-selection';

export const CanvasMainToolbar = React.memo(function CanvasMainToolbar() {
	const [mode] = useAtom(boardStore.modeAtom);
	const [isSelection] = useAtom(nodeSelectionStore.isSelectionAtom);
	const [isCreation] = useAtom(nodeManagerStore.isCreationAtom);
	const toggleMode = useSetAtom(boardStore.toggleMode);

	return (
		<div
			className={cn(
				'absolute top-20 left-20 flex flex-col bg-neutral-950 border border-neutral-700 p-1',
				{ 'pointer-events-none': isSelection || isCreation }
			)}
		>
			<ButtonProvider iconButton>
				<TooltipGroup>
					<Tooltip
						className="flex items-center gap-x-1 pr-1"
						content={
							<>
								Select <Key content="S" />
							</>
						}
						side="right"
					>
						<ToggleButton
							onClick={() => toggleMode('selection')}
							pressed={mode === 'selection'}
							aria-label="Select"
							aria-keyshortcuts="s"
						>
							<Icon.MousePointer />
						</ToggleButton>
					</Tooltip>
					<Tooltip
						className="flex items-center gap-x-1 pr-1"
						content={
							<>
								Shape <Key content="F" />
							</>
						}
						side="right"
					>
						<ToggleButton
							onClick={() => toggleMode('add-shape-node')}
							pressed={mode === 'add-shape-node'}
							aria-label="Shape"
							aria-keyshortcuts="f"
						>
							<Icon.Square />
						</ToggleButton>
					</Tooltip>
				</TooltipGroup>
			</ButtonProvider>
		</div>
	);
});
