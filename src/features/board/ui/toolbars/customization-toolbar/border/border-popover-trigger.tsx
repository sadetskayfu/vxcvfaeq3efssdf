import { useTranslation } from '@/shared/translation';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';

export function BorderPopoverTrigger({ color }: { color: string | undefined }) {
	const { t } = useTranslation();

	return (
		<Tooltip content={t('Border style, opacity, corners and color')}>
			<Popover.Trigger
				aria-label={t('Border style, opacity, corners and color')}
				className="size-10 border-6 border-white outline-1 -outline-offset-1 outline-white bg-transparent my-focus-outline"
				style={{ borderColor: color }}
			/>
		</Tooltip>
	);
}
