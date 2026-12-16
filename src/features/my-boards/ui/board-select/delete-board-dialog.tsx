import * as React from 'react';
import { useSetAtom } from 'jotai';
import { useIsoLayoutEffect } from '@/shared/hooks/use-iso-layout-effect';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { myBoardsStore } from '../../store';
import { useBoardSelectContext } from './board-select-context';

export function DeleteBoardDialog({
	open,
	setOpen,
}: {
	open: boolean;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
	const [boardName, setBoardName] = React.useState<string>('');
	const { boardIdRef, initialBoardNameRef } = useBoardSelectContext();
	const { t } = useTranslation();

	const deleteBoard = useSetAtom(myBoardsStore.deleteBoard);

	useIsoLayoutEffect(() => {
		const initialBoardName = initialBoardNameRef.current;

		if (initialBoardName && open) {
			setBoardName(initialBoardName);
		}
	}, [open]);

	return (
		<Dialog.Root open={open} onOpenChange={setOpen}>
			<Dialog.Popup className="w-100">
				<Dialog.Header>
					<h2>{t('Delete board')}?</h2>
				</Dialog.Header>
				<div className="flex flex-col gap-y-6 p-4 pt-2">
					<Dialog.Description>
						{t('This will delete')}{' '}
						<span className="font-bold text-white underline underline-offset-4">{boardName}</span>
					</Dialog.Description>
					<div className="ml-auto flex gap-x-2">
						<Button size='3' onClick={() => setOpen(false)}>{t('Cancel')}</Button>
						<Button
							onClick={() => {
								const boardId = boardIdRef.current;

								if (boardId) {
									setOpen(false);
									deleteBoard(boardId);
								}
							}}
							color="red"
							variant="ghost"
							size='3'
						>
							{t('Delete')}
						</Button>
					</div>
				</div>
			</Dialog.Popup>
		</Dialog.Root>
	);
}
