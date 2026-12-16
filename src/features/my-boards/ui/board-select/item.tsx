import * as React from 'react';
import { useSetAtom } from 'jotai';
import { cn } from 'tailwind-variants';
import { useTranslation } from '@/shared/lib/translation';
import { BaseButton } from '@/shared/ui/base-button';
import { Border } from '@/shared/ui/border';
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
		<div
			className={cn(
				`group relative grid grid-cols-[1fr_100px_auto] items-center gap-x-4 select-none focus:outline-none active:bg-neutral-400/20`,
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
			<Border />
			<div className="min-w-0 flex gap-x-2 pl-4">
				<div className="truncate">{name}</div>
				{active && (
					<span className="bg-accent-700/10 dark:bg-accent-500/10 px-1.5 py-1 rounded-sm text-xs text-accent-700 dark:text-accent-500">
						{t('active')}
					</span>
				)}
			</div>
			<span className="text-sm text-neutral-400">{lastOpened}</span>
			<div onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
				<Menu.Root modal={false}>
					<Menu.Trigger
						render={<BaseButton variant="clear" color="secondary" iconButton />}
						className="data-popup-open:bg-accent-700/10 data-popup-open:text-accent-700 dark:data-popup-open:bg-accent-500/10 dark:data-popup-open:text-accent-500!"
						aria-label={t('Menu')}
					>
						<Icon.EllipsisVertical />
					</Menu.Trigger>
					<Menu.Popup side="left">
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
		</div>
	);
});
