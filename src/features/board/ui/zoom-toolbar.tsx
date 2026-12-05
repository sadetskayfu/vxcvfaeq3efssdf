import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Tooltip } from '@/shared/ui/tooltip';
import { useBoardHandlersContext } from '../board-handlers-context';
import { BOARD_SHORTCUTS } from '../board-shortcuts';
import { stageStore } from '../store/stage';

export const ZoomToolbar = React.memo(function ZoomToolbar() {
	const zoom = useAtomValue(stageStore.zoomAtom);
	const isMaxZoom = useAtomValue(stageStore.isMaxZoom);
	const isMinZoom = useAtomValue(stageStore.isMinZoom);

	const { zoomIn, zoomOut } = useBoardHandlersContext();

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
					onClick={zoomOut}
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
					onClick={zoomIn}
					disabled={isMaxZoom}
					iconButton
				>
					<Icon.Plus />
				</Button>
			</Tooltip>
		</div>
	);
});
