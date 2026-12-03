import * as React from 'react';
import { useIsoLayoutEffect } from '@/shared/hooks/use-iso-layout-effect';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { MaxLengthIndicator } from '@/shared/ui/max-length-indicator';
import { MAX_BOARD_NAME_LENGTH } from '../model';
import { validateBoardName } from '../utils';

export function CreateBoardDialog({
	children,
	onCreate,
	open: externalOpen,
	setOpen: externalSetOpen,
	initialBoardName = '',
}: {
	children?: React.ReactElement;
	onCreate: (boardName: string) => void;
	open?: boolean;
	setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
	initialBoardName?: string;
}) {
	const [internalOpen, internalSetOpen] = React.useState<boolean>(false);
	const [boardName, setBoardName] = React.useState<string>(initialBoardName);

	const open = externalOpen ?? internalOpen;
	const setOpen = externalSetOpen ?? internalSetOpen;

	const inputRef = React.useRef<HTMLInputElement>(null);

	const { t } = useTranslation();

	function handleBoardCreate() {
		const validatedBoardName = validateBoardName(boardName, true);

		if (typeof validatedBoardName === 'string') {
			onCreate(validatedBoardName);
			setOpen(false);
		}
	}

	useIsoLayoutEffect(() => {
		if (initialBoardName && open) {
			setBoardName(initialBoardName);
		}
	}, [open]);

	return (
		<Dialog.Root
			open={open}
			onOpenChange={setOpen}
			onOpenChangeComplete={open => {
				if (!open) {
					setBoardName('');
				}
			}}
		>
			{children}
			<Dialog.Popup className="w-100" initialFocus={inputRef} backdrop>
				<Dialog.Header>
					<h2>{t('Board creating')}</h2>
				</Dialog.Header>
				<div className="flex flex-col gap-y-5 p-4 pt-5">
					<div className="flex flex-col gap-y-1">
						<Input
							ref={inputRef}
							value={boardName}
							onValueChange={value => {
								if (validateBoardName(value)) {
									setBoardName(value);
								}
							}}
							onKeyDown={event => {
								if (event.key === 'Enter' && !event.repeat) {
									handleBoardCreate();
								}
							}}
							placeholder={t('Enter board name')}
						/>
						<MaxLengthIndicator value={boardName} maxLength={MAX_BOARD_NAME_LENGTH} />
					</div>
					<Button
						className="ml-auto"
						onClick={handleBoardCreate}
						disabled={boardName.length === 0}
						variant="ghost"
						color="accent"
					>
						{t('Create board')}
					</Button>
				</div>
			</Dialog.Popup>
		</Dialog.Root>
	);
}
