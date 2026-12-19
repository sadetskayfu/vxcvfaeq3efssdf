import { useAtomValue } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Tooltip } from '@/shared/ui/tooltip';
import { useBoardContext } from '../../board-context';
import { BOARD_SHORTCUTS } from '../../board-shortcuts';
import { stageStore } from '../../store/stage';

export function ZoomInButton() {
	const isMaxZoom = useAtomValue(stageStore.isMaxZoom);

	const { t } = useTranslation();
	const { zoomIn } = useBoardContext();

	return (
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
	);
}
