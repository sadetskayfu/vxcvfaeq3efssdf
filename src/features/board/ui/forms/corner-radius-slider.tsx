import * as React from 'react';
import { Checkbox, CheckboxGroup } from '@base-ui/react';
import { useTranslation } from '@/shared/lib/translation';
import { AnimatedBorder } from '@/shared/ui/animated-border';
import { Icon } from '@/shared/ui/icons';
import {
	CORNER_RADIUS_STEP,
	MAX_CORNER_RADIUS,
	MIN_CORNER_RADIUS,
} from '../../modules/node-customization';
import { Slider } from './slider';

const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;

type Corner = (typeof CORNERS)[number];
type CornerRadiusValue = [number, number, number, number];

function getCornerIndex(corner: Corner | undefined) {
	switch (corner) {
		case 'top-left':
			return 0;
		case 'top-right':
			return 1;
		case 'bottom-right':
			return 2;
		case 'bottom-left':
			return 3;
		default:
			return 0;
	}
}

export function CornerRadiusSlider({
	cornerRadius,
	onCornerRadiusChange,
}: {
	cornerRadius: CornerRadiusValue;
	onCornerRadiusChange: (cornerRadius: CornerRadiusValue) => void;
}) {
	const [selectedCorners, setSelectedCorners] = React.useState<Corner[]>([
		'top-left',
		'top-right',
		'bottom-left',
		'bottom-right',
	]);
	const { t } = useTranslation();

	function handleCornerRadiusChange(value: number) {
		const newCornderRadius = [...cornerRadius] as CornerRadiusValue;

		selectedCorners.forEach(corner => {
			const index = getCornerIndex(corner);

			newCornderRadius[index] = value;
		});

		onCornerRadiusChange(newCornderRadius);
	}

	return (
		<div>
			<Slider
				label={'Corner radius'}
				value={cornerRadius[getCornerIndex(selectedCorners[0])]}
				min={MIN_CORNER_RADIUS}
				max={MAX_CORNER_RADIUS}
				step={CORNER_RADIUS_STEP}
				onValueChange={handleCornerRadiusChange}
				disabled={selectedCorners.length === 0}
			/>
			<CheckboxGroup
				className="flex gap-x-1 mt-2"
				value={selectedCorners}
				onValueChange={value => setSelectedCorners(value as Corner[])}
			>
				{CORNERS.map(corner => (
					<AnimatedBorder
						key={corner}
						render={
							<Checkbox.Root
								aria-label={t(`Corner ${corner}`)}
								className="relative p-2 text-neutral-700 data-checked:text-green-400"
								value={corner}
							/>
						}
					>
						<Icon.Corner corner={corner} />
					</AnimatedBorder>
				))}
			</CheckboxGroup>
		</div>
	);
}
