import * as React from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Key } from '@/shared/ui/key';
import { Tooltip } from '@/shared/ui/tooltip';
import { historyStore } from '../model';

export function HistoryToolbar() {
	const [hasUndo] = useAtom(historyStore.hasUndo);
	const [hasRedo] = useAtom(historyStore.hasRedo);
	const undo = useSetAtom(historyStore.undo);
	const redo = useSetAtom(historyStore.redo);

	return (
		<React.Fragment>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				content={
					<>
						Undo <Key content="Ctrl + Z" />
					</>
				}
				side="top"
			>
				<Button
					aria-label="Undo"
					onClick={undo}
					disabled={!hasUndo}
					iconButton
					focusableWhenDisabled
				>
					<Icon.Undo />
				</Button>
			</Tooltip>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				content={
					<>
						Redo <Key content="Ctrl + Shift + Z" />
					</>
				}
				side="top"
			>
				<Button
					aria-label="Redo"
					onClick={redo}
					disabled={!hasRedo}
					iconButton
					focusableWhenDisabled
				>
					<Icon.Redo />
				</Button>
			</Tooltip>
		</React.Fragment>
	);
}
