import { useTranslation } from '@/shared/lib/translation';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';

export function TextColorPopoverTrigger({ color, active }: { color: string; active: boolean }) {
	const { t } = useTranslation();

	return (
		<Tooltip content={t('Text color')}>
			<Popover.Trigger
				aria-label={t('Text color')}
				render={<Button variant="outlined" iconButton color={active ? 'accent' : 'secondary'} />}
			>
				<Icon.Type />
				<span
					className="absolute bottom-0 w-full h-2 border border-neutral-700"
					style={{ backgroundColor: color }}
				/>
			</Popover.Trigger>
		</Tooltip>
	);
}
