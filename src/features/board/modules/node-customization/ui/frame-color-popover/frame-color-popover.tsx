import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { ColorsRadioGroup } from '@/features/board/ui/forms';
import { useTranslation } from '@/shared/lib/translation';
import { Popover } from '@/shared/ui/popover';
import { nodeCustomizationStore } from '../../model';
import { FrameColorPopoverTrigger } from './frame-color-popover-trigger';

export function FrameColorPopover() {
	const color = useAtomValue(nodeCustomizationStore.getFrameFillColor);
	const [rgbaColor] = useAtom(nodeCustomizationStore.getColor({ value: color, opacity: 1 }));

	const setFrameStyles = useSetAtom(nodeCustomizationStore.setFrameStyles);

	const { t } = useTranslation();

	return (
		<Popover.Root>
			<FrameColorPopoverTrigger color={rgbaColor} />
			<Popover.Popup
				aria-label={t('Frame fill color')}
				className="p-3"
				side="bottom"
				align="start"
				sideOffset={13}
			>
				<ColorsRadioGroup
					color={color}
					onColorChange={value => setFrameStyles({ fillColor: value })}
				/>
			</Popover.Popup>
		</Popover.Root>
	);
}
