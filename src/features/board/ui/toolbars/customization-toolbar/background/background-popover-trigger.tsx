import { useAtomValue } from 'jotai';
import { nodeCustomizationStore } from '@/features/board/model/node-customization';
import { templateStore } from '@/features/templates';
import { useTranslation } from '@/shared/translation';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';
import type { Color } from '@/features/board/model/node-customization';

export function BackgroundPopoverTrigger() {
	const activeColorValue = useAtomValue(
		nodeCustomizationStore.activeBackground('color')
	) as Color;
	const color = useAtomValue(templateStore.colorHexByValue(activeColorValue));
	const { t } = useTranslation();

	return (
		<Tooltip content={t('Set color and opacity')}>
			<Popover.Trigger
				aria-label={t('Set color and opacity')}
				className="size-10 border border-white my-focus-outline"
				style={{ backgroundColor: color }}
			/>
		</Tooltip>
	);
}
