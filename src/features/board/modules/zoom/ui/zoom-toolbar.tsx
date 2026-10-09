import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useBoardContext } from '@/features/board/board-context';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Tooltip } from '@/shared/ui/tooltip';
import { zoomStore } from '../model';

export const ZoomToolbar = React.memo(function ZoomToolbar() {
	const zoom = useAtomValue(zoomStore.zoomAtom);
	const isMaxZoom = useAtomValue(zoomStore.isMaxZoom);
	const isMinZoom = useAtomValue(zoomStore.isMinZoom);

	const { handleZoomOut, handleZoomIn } = useBoardContext();

	const { t } = useTranslation();

	return (
		<div className="absolute bottom-5 right-5 p-2 bg-neutral-900 border border-neutral-800 shadow-xl shadow-neutral-950 flex items-center gap-x-3">
			<Tooltip content={t('Zoom out')}>
				<Button onClick={handleZoomOut} disabled={isMinZoom} iconButton>
					<Icon.Minus />
				</Button>
			</Tooltip>
			<span className="w-14 flex justify-center">{Math.round(zoom * 100) + '%'}</span>
			<Tooltip content={t('Zoom in')}>
				<Button onClick={handleZoomIn} disabled={isMaxZoom} iconButton>
					<Icon.Plus />
				</Button>
			</Tooltip>
		</div>
	);
});
