import * as React from 'react';
import { useSetAtom } from 'jotai';
import { useIsoLayoutEffect } from '@/shared/hooks/use-iso-layout-effect';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { MaxLengthIndicator } from '@/shared/ui/max-length-indicator';
import { MAX_BOARD_NAME_LENGTH } from '../../model';
import { myBoardsStore } from '../../store';
import { validateBoardName } from '../../utils';
import { useBoardSelectContext } from './board-select-context';

export function RenameBoardDialog({
	open,
	setOpen,
}: {
	open: boolean;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
	const [newName, setNewName] = React.useState<string>('');
	const inputRef = React.useRef<HTMLInputElement>(null);

	const { boardIdRef, initialBoardNameRef } = useBoardSelectContext();
	const { t } = useTranslation();

	const renameBoard = useSetAtom(myBoardsStore.renameBoard);

	function handleRename() {
		const boardId = boardIdRef.current;

		if (!boardId) {
			return;
		}

		const boardName = validateBoardName(newName, true);

		if (typeof boardName === 'string') {
			if (boardName !== initialBoardNameRef.current) {
				renameBoard({ boardId, boardName });
			}

			setOpen(false);
		}
	}

	useIsoLayoutEffect(() => {
		const initialBoardName = initialBoardNameRef.current;

		if (initialBoardName && open) {
			setNewName(initialBoardName);
		}
	}, [open]);

	return (
		<Dialog.Root open={open} onOpenChange={setOpen}>
			<Dialog.Popup className="w-100" initialFocus={inputRef}>
				<Dialog.Header>
					<h2>{t('Board name changes')}</h2>
				</Dialog.Header>
				<div className="flex flex-col gap-y-5 p-4 pt-5">
					<div className="flex flex-col gap-y-1">
						<Input
							ref={inputRef}
							value={newName}
							onValueChange={value => {
								if (validateBoardName(value)) {
									setNewName(value);
								}
							}}
							onKeyDown={event => {
								if (event.key === 'Enter' && !event.repeat) {
									handleRename();
								}
							}}
							placeholder={t('Enter board name')}
						/>
						<MaxLengthIndicator value={newName} maxLength={MAX_BOARD_NAME_LENGTH} />
					</div>
					<Button
						className="ml-auto"
						onClick={handleRename}
						disabled={newName.length === 0}
						color="accent"
						variant="ghost"
					>
						{t('Change name')}
					</Button>
				</div>
			</Dialog.Popup>
		</Dialog.Root>
	);
}
