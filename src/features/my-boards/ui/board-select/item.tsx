import * as React from 'react';
import { useSetAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Menu } from '@/shared/ui/menu';
import { myBoardsStore } from '../../store';
import { useBoardSelectContext } from './board-select-context';

export const Item = React.memo(function BoardItem(
	props: {
		id: string;
		name: string;
		lastOpened: string;
		active: boolean;
		deleteDisabled: boolean;
	} & React.ComponentProps<'div'>
) {
	const { className, id, name, lastOpened, active, deleteDisabled, ...otherProps } = props;

	const selectBoard = useSetAtom(myBoardsStore.selectBoard);

	const { t } = useTranslation();
	const { handleRename, handleDuplicate, handleDelete, closeRootDialog } = useBoardSelectContext();

	return (
		<div className="relative hover:bg-green-200/10">
			<div
				className={cn(
					`grid grid-cols-2 gap-x-4 items-center
					py-2 pl-4 
					select-none
					focus:outline-none focus-visible:bg-green-200/10`,
					!active && 'active:bg-green-200/15',
					className
				)}
				tabIndex={0}
				onClick={() => {
					if (!active) {
						selectBoard(id);
						closeRootDialog();
					}
				}}
				onKeyDown={event => {
					if (event.key === 'Enter' && !event.repeat) {
						if (!active) {
							selectBoard(id);
							closeRootDialog();
						}
					}
				}}
				{...otherProps}
			>
				<div className="flex gap-x-2">
					<span className="truncate text-white">{name}</span>
					{active && (
						<span className="bg-green-200/10 px-1.5 py-1 text-xs text-green-400">
							{t('active')}
						</span>
					)}
				</div>
				<span className="pr-12 text-xs text-neutral-500">{lastOpened}</span>
			</div>
			<Menu.Root modal={false}>
				<Menu.Trigger
					render={<Button size="2" variant="clear" iconButton />}
					className="absolute right-1 top-1/2 -translate-y-1/2 data-popup-open:text-green-400! data-popup-open:bg-green-200/10!"
					aria-label={t('Menu')}
				>
					<Icon.EllipsisVertical />
				</Menu.Trigger>
				<Menu.Popup className="p-1" side="left">
					<Menu.Item nativeButton render={<button />} onClick={() => handleRename(id, name)}>
						{t('Change name')}
					</Menu.Item>
					<Menu.Item nativeButton render={<button />} onClick={() => handleDuplicate(id, name)}>
						{t('Duplicate')}
					</Menu.Item>
					<Menu.Item
						nativeButton
						render={<button />}
						disabled={deleteDisabled}
						onClick={() => handleDelete(id, name)}
						className="text-red-400"
					>
						{t('Delete')}
					</Menu.Item>
				</Menu.Popup>
			</Menu.Root>
		</div>
	);
});
