import { useAtomValue } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Tooltip } from '@/shared/ui/tooltip';
import { useBoardContext } from '../../board-context';
import { BOARD_SHORTCUTS } from '../../board-shortcuts';
import { stageStore } from '../../store/stage';

export function ZoomOutButton() {
	const isMinZoom = useAtomValue(stageStore.isMinZoom);
    
	const { t } = useTranslation();
	const { zoomOut } = useBoardContext();

	return (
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
	);
}
