import * as React from 'react';
import { useAtomValue } from 'jotai';
import { useTranslation } from '@/shared/lib/translation';
import { AnimatedBorder } from '@/shared/ui/animated-border';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { myBoardsStore } from '../../model';
import { ColorPicker } from './color-picker';

const SIZE = 40;
const GAP = 8;
const PADDING = 4;

export function ColorPickerList() {
	const [isCollapsed, setIsCollapsed] = React.useState<boolean>(false);
	const colors = useAtomValue(myBoardsStore.getBoardColorsArray);

	const { t } = useTranslation();

	return (
		<div
			className="flex overflow-hidden transition-[width]"
			style={{
				marginLeft: `-${PADDING}px`,
				padding: `${PADDING}px`,
				columnGap: `${GAP}px`,
				width: isCollapsed
					? `${(colors.length + 1) * SIZE + colors.length * GAP + PADDING * 2}px`
					: `${3 * SIZE + 2 * GAP + PADDING * 2}px`,
			}}
		>
			{isCollapsed ? (
				<React.Fragment>
					{colors.map(color => (
						<ColorPicker key={color.value} size={SIZE} value={color.value} hex={color.hex} />
					))}
					<Button
						aria-label={t('Close color panel')}
						variant="ghost"
						iconButton
						onClick={() => setIsCollapsed(false)}
					>
						<Icon.X />
					</Button>
				</React.Fragment>
			) : (
				<AnimatedBorder aria-label={t('Open color panel')} onClick={() => setIsCollapsed(true)}>
					<div
						style={{ columnGap: `${GAP}px` }}
						className="flex mask-[linear-gradient(to_left,transparent_0,black_40px,black_100%)] mask-no-repeat"
					>
						{colors.map((color, index) => {
							if (index > 2) {
								return null;
							}

							return (
								<div
									key={color.value}
									className="shrink-0 border border-neutral-700"
									style={{ width: `${SIZE}px`, height: `${SIZE}px`, backgroundColor: color.hex }}
								/>
							);
						})}
					</div>
				</AnimatedBorder>
			)}
		</div>
	);
}
