import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';

export function FigureColorPopoverTrigger({ color }: { color: string | undefined }) {
	const { t } = useTranslation();

	return (
		<Tooltip content={t('Shape color and opacity')}>
			<Popover.Trigger
				aria-label={t('Shape color and opacity')}
				style={{ backgroundColor: color }}
				render={<Button variant="outlined" iconButton />}
			/>
		</Tooltip>
	);
}
