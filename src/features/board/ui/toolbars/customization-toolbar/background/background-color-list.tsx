import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { nodeCustomizationStore } from '@/features/board/model/node-customization';
import { templateStore } from '@/features/templates';
import { useTranslation } from '@/shared/translation';
import { ColorButton } from '@/shared/ui/color-button';
import type { Color } from '@/features/board/model/node-customization';

export function BackgroundColorList() {
	const [templateColors] = useAtom(templateStore.templateColorsArray);
	const activeColor = useAtomValue(nodeCustomizationStore.activeBackground('color')) as Color;
	const setBackground = useSetAtom(nodeCustomizationStore.setBackground);
	const { t } = useTranslation();

	return (
		<div className="text-xs">
			{t('All colors')}
			<div className="mt-2 grid grid-cols-5 gap-1">
				<ColorButton
					active={activeColor === null}
                    aria-label={t('No color')}
					onClick={() => {
						setBackground({ color: null }, true);
					}}
				/>
				{templateColors.map(color => (
					<ColorButton
						key={`${color.value}`}
						color={color.hex}
						active={color.value === activeColor}
                        aria-label={`${t('Color')} ${color.value} ${color.hex}`}
						onClick={() => {
							setBackground({ color: color.value }, true);
						}}
					/>
				))}
			</div>
		</div>
	);
}
