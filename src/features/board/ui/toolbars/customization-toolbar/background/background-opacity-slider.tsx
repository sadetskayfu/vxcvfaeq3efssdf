import * as React from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
	DEFAULT_BACKGROUND,
	nodeCustomizationStore,
} from '@/features/board/model/node-customization';
import { useDebouncedCallback } from '@/shared/hooks/use-debounced-callback';
import { useTranslation } from '@/shared/translation';
import { Slider } from '@/shared/ui/slider';
import type { Opacity } from '@/features/board/model/node-customization';

export function BackgroundOpacitySlider() {
	const initialOpacity = useAtomValue(
		nodeCustomizationStore.activeBackground('opacity')
	) as Opacity | null;
	const [opacity, setOpacity] = React.useState<Opacity>(
		initialOpacity ?? DEFAULT_BACKGROUND.opacity
	);
	const setBackground = useSetAtom(nodeCustomizationStore.setBackground);
	const debouncedSetBackground = useDebouncedCallback(setBackground, 700);
	const { t } = useTranslation();

	React.useEffect(() => {
		if (initialOpacity !== null) {
			setOpacity(initialOpacity);
		}
	}, [initialOpacity]);

	return (
		<Slider.Root
			value={opacity}
			onValueChange={value => {
				setOpacity(value as Opacity);
				setBackground({ opacity: value as Opacity });
			}}
			onValueCommitted={value => {
				setOpacity(value as Opacity);
				debouncedSetBackground({ opacity: value as Opacity }, true);
			}}
			min={10}
			max={100}
			step={10}
		>
			<Slider.Track className="w-full">
				<Slider.Thumb />
			</Slider.Track>
			<div className="flex justify-between text-xs mt-2">
				<Slider.Label>{t('Opacity')}</Slider.Label>
				<Slider.Value className="text-neutral-500">{values => `${values}%`}</Slider.Value>
			</div>
		</Slider.Root>
	);
}
