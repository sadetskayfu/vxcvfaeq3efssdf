import * as React from 'react';
import { useAtom } from 'jotai';
import { Line } from 'react-konva';
import { TextBadge } from '@/features/board/ui';
import { guidelinesStore } from '../model';

export const Guidelines = React.memo(function Guidelines() {
	const [guidelines] = useAtom(guidelinesStore.guidelinesAtom);
	const [distanceLines] = useAtom(guidelinesStore.distanceLinesAtom);

	return (
		<React.Fragment>
			{guidelines.map((line, index) => {
				return (
					<Line
						key={index}
						points={line.points}
						stroke="rgb(131, 210, 85)"
						strokeWidth={1}
						dash={[8, 8]}
						dashEnabled={true}
						strokeScaleEnabled={false}
						perfectDrawEnabled={false}
						listening={false}
					/>
				);
			})}
			{distanceLines.map((line, index) => {
				return (
					<Line
						key={index}
						points={line.points}
						strokeWidth={2}
						stroke="#05df72"
						strokeScaleEnabled={false}
						perfectDrawEnabled={false}
						listening={false}
					/>
				);
			})}
			{distanceLines.map((line, index) => {
				let textX: number = 0;
				let textY: number = 0;

				if (line.orientation === 'vertical') {
					textX = line.points[0];
					textY = (line.points[1] + line.points[3]) / 2;
				} else {
					textX = (line.points[0] + line.points[2]) / 2;
					textY = line.points[1];
				}

				return (
					<TextBadge
						key={index}
						text={line.distance}
						x={textX}
						y={textY}
						offsetY={(textHeight, textPadding) =>
							line.orientation === 'horizontal'
								? textHeight + textPadding + 5
								: (textHeight + textPadding) / 2
						}
						offsetX={(textWidth, textPadding) =>
							line.orientation === 'horizontal'
								? (textWidth + textPadding) / 2
								: textWidth + textPadding + 5
						}
						dependency={[line.distance]}
						color="gray"
					/>
				);
			})}
		</React.Fragment>
	);
});
