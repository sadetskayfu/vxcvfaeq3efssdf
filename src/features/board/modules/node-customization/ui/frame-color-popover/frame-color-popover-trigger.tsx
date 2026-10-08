import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';

export function FrameColorPopoverTrigger({ color }: { color: string | undefined }) {
	const { t } = useTranslation();

	return (
		<Tooltip content={t('Frame fill color')}>
			<Popover.Trigger
				aria-label={t('Frame fill color')}
				style={{ backgroundColor: color }}
				render={<Button variant="outlined" iconButton />}
			/>
		</Tooltip>
	);
}
