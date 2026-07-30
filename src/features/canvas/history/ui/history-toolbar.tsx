import { useAtom, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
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

	const { t } = useTranslation();

	return (
		<div className="p-2 bg-neutral-900 border border-neutral-700 shadow-xl shadow-neutral-950 flex flex-col gap-y-1">
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				content={
					<>
						{t('Undo')} <Key content="Ctrl + Z" />
					</>
				}
				side="right"
			>
				<Button aria-label={t('Undo')} onClick={undo} disabled={!hasUndo} iconButton>
					<Icon.Undo />
				</Button>
			</Tooltip>
			<Tooltip
				className="flex items-center gap-x-1 pr-1"
				content={
					<>
						{t('Redo')} <Key content="Ctrl + Shift + Z" />
					</>
				}
				side="right"
			>
				<Button aria-label={'Redo'} onClick={redo} disabled={!hasRedo} iconButton>
					<Icon.Redo />
				</Button>
			</Tooltip>
		</div>
	);
}
