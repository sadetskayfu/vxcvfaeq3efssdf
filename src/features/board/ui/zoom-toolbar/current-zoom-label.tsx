import { useAtomValue } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { stageStore } from '../../store/stage';

export function CurrentZoomLabel() {
	const zoom = useAtomValue(stageStore.zoomAtom);
	const { t } = useTranslation();

	return (
		<span aria-label={`${t('Current zoom')}: ${zoom * 100}%`} className="flex w-14 justify-center">
			{Math.round(zoom * 100) + '%'}
		</span>
	);
}
