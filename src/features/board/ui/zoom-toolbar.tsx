import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Tooltip } from '@/shared/ui/tooltip';
import { useBoardHandlersContext } from '../board-handlers-context';
import { zoomStore } from '../store/zoom';
import { BOARD_SHORTCUTS } from '../board-shortcuts';

export const ZoomToolbar = React.memo(function ZoomToolbar() {
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const isMaxZoom = useAtomValue(zoomStore.isMaxZoom);
	const isMinZoom = useAtomValue(zoomStore.isMinZoom);

	const { handleZoomOut, handleZoomIn } = useBoardHandlersContext();

	const { t } = useTranslation();

	return (
		<div
			aria-label={t('Zoom toolbar')}
			className="p-3 rounded-lg bg-white dark:bg-neutral-800 shadow-xl shadow-neutral-300 dark:shadow-neutral-950 flex items-center gap-x-3"
		>
			<Tooltip content={t('Zoom out')}>
				<Button
					aria-label={t('Zoom out')}
					aria-keyshortcuts={BOARD_SHORTCUTS['zoom-out'].ariaKeyshortcuts}
					onClick={handleZoomOut}
					disabled={isMinZoom}
					iconButton
				>
					<Icon.Minus />
				</Button>
			</Tooltip>
			<span
				aria-label={`${t('Current zoom')}: ${zoom * 100}%`}
				className="w-14 flex justify-center"
			>
				{Math.round(zoom * 100) + '%'}
			</span>
			<Tooltip content={t('Zoom in')}>
				<Button
					aria-label={t('Zoom in')}
					aria-keyshortcuts={BOARD_SHORTCUTS['zoom-in'].ariaKeyshortcuts}
					onClick={handleZoomIn}
					disabled={isMaxZoom}
					iconButton
				>
					<Icon.Plus />
				</Button>
			</Tooltip>
		</div>
	);
});
