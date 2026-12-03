import { svgStrToDataUrl } from '@/shared/utils';
import { FIGURE_TYPE_VALUES, getFigureSvgString } from '../model/nodes';
import type { FigureType } from '../model/nodes';

type FigureSvgParams = {
	width: number;
	height: number;
	fill: string;
};
type FigureSvgDataUrls = Record<FigureType, string>;

const cache = new Map<string, FigureSvgDataUrls>();

export function useFigureSvgDataUrls(params: FigureSvgParams) {
	const key = `${params.width}_${params.height}_${params.fill}`;
	const cached = cache.get(key);

	if (cached) {
		return cached;
	}

	const urls = {} as FigureSvgDataUrls;

	FIGURE_TYPE_VALUES.forEach(figure => {
		urls[figure] = svgStrToDataUrl(getFigureSvgString(figure, params));
	});

	cache.set(key, urls);

	return urls;
}
