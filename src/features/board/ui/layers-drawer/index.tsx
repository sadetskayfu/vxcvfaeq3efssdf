import * as React from 'react';
import { cn } from 'tailwind-variants';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Drawer } from '@/shared/ui/drawer';
import { Icon } from '@/shared/ui/icons';
import { Separator } from '@/shared/ui/separator';
import { Tooltip } from '@/shared/ui/tooltip';
import { useIsPointerEventsDisabled } from '../../hooks/use-is-pointer-events-disabled';
import { LayerList } from '../layer-list';
import { Border } from '@/shared/ui/border';

export const LayersDrawer = React.memo(function LayersDrawer() {
	const { t } = useTranslation();
	const isPointerEventDisabled = useIsPointerEventsDisabled();

	return (
		<Drawer.Root
			swipeDirection="right"
			modal={false}
			disablePointerDismissal
			onOpenChange={(open, event) => {
				if (!open && event.reason === 'escape-key') {
					event.cancel();
					event.allowPropagation();
				}
			}}
		>
			<Tooltip className="flex items-center gap-x-1 pr-1" side="left" content={t('Layers')}>
				<Drawer.Trigger aria-label={t('Layers')} render={<Button iconButton />}>
					<Icon.Layers />
				</Drawer.Trigger>
			</Tooltip>
			<Drawer.Popup
				viewportPadding={5}
				side="right"
				className={cn(
					'flex h-full max-h-full w-100 flex-col p-2',
					isPointerEventDisabled && 'pointer-events-none'
				)}
			>
				<Drawer.Title className="px-4 pt-2 font-bold text-neutral-950 select-none dark:text-white">
					{t('Layers')}
				</Drawer.Title>
				<Separator orientation="horizontal" className="my-4" />
				<Drawer.Content className="flex min-h-0 flex-col">
					<LayerList />
					<Drawer.Close
						aria-label={t('Close')}
						className={
							// prettier-ignore
							`group absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2
							h-15 w-10 text-lg flex items-center justify-center 
							rounded-lg outline-none transition-colors
							bg-white active:bg-neutral-100 dark:bg-neutral-800 dark:active:bg-neutral-900
							shadow-[-1px_0px_1px_0px] shadow-neutral-300 dark:shadow-neutral-950`
						}
					>
						<Border />
						<Icon.ChevronRight />
					</Drawer.Close>
				</Drawer.Content>
			</Drawer.Popup>
		</Drawer.Root>
	);
});
