import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider } from '@/features/board/ui/forms';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeCustomizationStore } from '../../model';
import { ShapeColorPopoverTrigger } from './shape-color-popover-trigger';

export function ShapeColorPopover() {
	const { color, opacity } = useAtomValue(nodeCustomizationStore.getShapeColor);
	const [rgbaColor] = useAtom(nodeCustomizationStore.getColor({ value: color, opacity: opacity }));

	const setShapeStyles = useSetAtom(nodeCustomizationStore.setShapeStyles);

	const { t } = useTranslation();

	return (
		<Popover.Root>
			<ShapeColorPopoverTrigger color={rgbaColor} />
			<Popover.Popup
				aria-label={t('Shape color and opacity')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<Slider
					label="Opacity"
					value={opacity}
					min={0.1}
					max={1}
					step={0.1}
					getValue={opacity => `${opacity * 100}%`}
					onValueChange={value => setShapeStyles({ opacity: value })}
					disabled={color === null}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup color={color} onColorChange={value => setShapeStyles({ color: value })} />
			</Popover.Popup>
		</Popover.Root>
	);
}
