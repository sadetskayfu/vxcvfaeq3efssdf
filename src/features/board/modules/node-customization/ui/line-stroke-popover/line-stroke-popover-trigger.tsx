import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';

export function LineStrokePopoverTrigger({ color }: { color: string }) {
	const { t } = useTranslation();

	return (
		<Tooltip content={t('Line style, opacity, size and color')}>
			<Popover.Trigger
				aria-label={t('Line style, opacity, size and color')}
				render={<Button variant="outlined" iconButton />}
			>
				<span
					className="h-1 w-6 border-t-4 outline outline-neutral-300"
					style={{ borderColor: color }}
				/>
			</Popover.Trigger>
		</Tooltip>
	);
}
