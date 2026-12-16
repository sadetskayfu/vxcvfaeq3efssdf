import { useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { Icon } from '@/shared/ui/icons';
import { Tooltip } from '@/shared/ui/tooltip';
import { myBoardsStore } from '../store';
import { CreateBoardDialog } from './create-board-dialog';

export function AddNewBoardButton() {
	const createBoard = useSetAtom(myBoardsStore.createBoard);

	const { t } = useTranslation();

	return (
		<CreateBoardDialog onCreate={createBoard}>
			<Tooltip content={t('Add new board')} side="bottom">
				<Dialog.Trigger
					render={
						<Button
							className="rounded-l-none"
							aria-label={t('Add new board')}
							variant="ghost"
							color="accent"
							size="4"
							iconButton
						/>
					}
				>
					<Icon.Plus />
				</Dialog.Trigger>
			</Tooltip>
		</CreateBoardDialog>
	);
}
