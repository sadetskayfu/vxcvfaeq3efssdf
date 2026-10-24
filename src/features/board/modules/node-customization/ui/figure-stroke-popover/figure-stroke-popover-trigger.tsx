import { useTranslation } from '@/shared/lib/translation';
import { AnimatedBorder } from '@/shared/ui/animated-border';
import { Popover } from '@/shared/ui/popover';
import { Tooltip } from '@/shared/ui/tooltip';
import type { StrokeStyleValue } from '../../model';

export function FigureStrokePopoverTrigger({
	strokeColor,
	strokeStyle,
}: {
	strokeColor: string | undefined;
	strokeStyle: StrokeStyleValue;
}) {
	const { t } = useTranslation();

	return (
		<Tooltip content={t('Border style, opacity, corners and color')}>
			<Popover.Trigger
				aria-label={t('Border style, opacity, corners and color')}
				className="size-10 border border-neutral-300 outline-6 -outline-offset-6"
				style={{ outlineStyle: strokeStyle, outlineColor: strokeColor }}
				render={<AnimatedBorder applyFocusedStyles={false} />}
			/>
		</Tooltip>
	);
}
