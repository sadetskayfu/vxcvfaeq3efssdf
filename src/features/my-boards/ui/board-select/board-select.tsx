import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { myBoardsStore } from '../../store';
import { CreateBoardDialog } from '../create-board-dialog';
import { BoardSelectContext } from './board-select-context';
import { DeleteBoardDialog } from './delete-board-dialog';
import { ItemList } from './item-list';
import { RenameBoardDialog } from './rename-board-dialog';

export function BoardSelect() {
	const [open, setOpen] = React.useState<boolean>(false);
	const [renameDialogOpen, setRenameDialogOpen] = React.useState<boolean>(false);
	const [duplicateDialogOpen, setDuplicateDialogOpen] = React.useState<boolean>(false);
	const [deleteDialogOpen, setDeleteDialogOpen] = React.useState<boolean>(false);

	const boardIdRef = React.useRef<string | null>(null);
	const initialBoardNameRef = React.useRef<string | null>(null);

	const activeBoardName = useAtomValue(myBoardsStore.getActiveBoardName);
	const createBoard = useSetAtom(myBoardsStore.createBoard);
	const duplicateBoard = useSetAtom(myBoardsStore.duplicateBoard)

	const { t } = useTranslation();

	const closeRootDialog = React.useCallback(() => {
		setOpen(false);
		setRenameDialogOpen(false);
		setDuplicateDialogOpen(false);
		setDeleteDialogOpen(false);
		boardIdRef.current = null;
		initialBoardNameRef.current = null;
	}, []);

	const handleRename = React.useCallback((boardId: string, initialBoardName: string) => {
		boardIdRef.current = boardId;
		initialBoardNameRef.current = initialBoardName;

		setRenameDialogOpen(true);
	}, []);

	const handleDelete = React.useCallback((boardId: string, boardName: string) => {
		boardIdRef.current = boardId;
		initialBoardNameRef.current = boardName;

		setDeleteDialogOpen(true);
	}, []);

	const handleDuplicate = React.useCallback(
		(referenceBoardId: string, initialBoardName: string) => {
			boardIdRef.current = referenceBoardId;
			initialBoardNameRef.current = initialBoardName;

			setDuplicateDialogOpen(true);
		},
		[]
	);

	const contextValue: BoardSelectContext = React.useMemo(
		() => ({
			boardIdRef,
			initialBoardNameRef,
			closeRootDialog,
			handleRename,
			handleDelete,
			handleDuplicate,
		}),
		[]
	);

	return (
		<Dialog.Root open={open} onOpenChange={setOpen}>
			<BoardSelectContext.Provider value={contextValue}>
				<Dialog.Trigger
					render={
						<Button className="w-50 rounded-r-none" color="accent" variant="filled" size="4" />
					}
				>
					<span className="truncate font-bold">{activeBoardName}</span>
				</Dialog.Trigger>
				<Dialog.Popup className="w-160" backdrop={true}>
					<Dialog.Header>
						<h2>{t('Your boards')}</h2>
					</Dialog.Header>
					<ItemList />
					<div className="p-4 mt-2">
						<CreateBoardDialog
							onCreate={boardName => {
								createBoard(boardName);
								closeRootDialog();
							}}
						>
							<Dialog.Trigger
								render={<Button className="w-full" color="accent" variant="ghost" size="3" />}
							>
								{t('Add new board')}
							</Dialog.Trigger>
						</CreateBoardDialog>
					</div>
				</Dialog.Popup>
				<DeleteBoardDialog open={deleteDialogOpen} setOpen={setDeleteDialogOpen} />
				<RenameBoardDialog open={renameDialogOpen} setOpen={setRenameDialogOpen} />
				<CreateBoardDialog
					open={duplicateDialogOpen}
					setOpen={setDuplicateDialogOpen}
					initialBoardName={initialBoardNameRef.current || ''}
					onCreate={(boardName) => {
						const boardId = boardIdRef.current;

						if (boardId) {
							duplicateBoard(boardId, boardName);
							closeRootDialog();
						}
					}}
				/>
			</BoardSelectContext.Provider>
		</Dialog.Root>
	);
}
