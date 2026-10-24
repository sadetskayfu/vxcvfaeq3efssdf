import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup, Slider } from '@/features/board/ui/forms';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { Separator } from '@/shared/ui/separator';
import { nodeCustomizationStore } from '../../model';
import { FigureColorPopoverTrigger } from './figure-color-popover-trigger';

export function FigureColorPopover() {
	const { color, opacity } = useAtomValue(nodeCustomizationStore.getFigureFillColor);
	const [rgbaColor] = useAtom(nodeCustomizationStore.getColor({ value: color, opacity: opacity }));

	const setFigureStyles = useSetAtom(nodeCustomizationStore.setFigureStyles);

	const { t } = useTranslation();

	return (
		<Popover.Root>
			<FigureColorPopoverTrigger color={rgbaColor} />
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
					onValueChange={value => setFigureStyles({ fillOpacity: value })}
					disabled={color === null}
				/>
				<Separator className="my-4" orientation="horizontal" />
				<ColorsRadioGroup
					color={color}
					onColorChange={value => setFigureStyles({ fillColor: value })}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
