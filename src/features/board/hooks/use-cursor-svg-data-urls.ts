import { svgStrToDataUrl } from '@/shared/utils';

const CURSOR_TYPE_VALUES = [
	'hand',
	'hand-grab',
	'eraser',
	'pen',
	'frame',
	'plus',
	'text',
] as const;

type CursorType = (typeof CURSOR_TYPE_VALUES)[number];
type CursorSvgParams = {
	width: number;
	height: number;
	fill: string;
	stroke: string;
};
type CursorSvgDataUrls = Record<CursorType, string>;

const cache = new Map<string, CursorSvgDataUrls>();

function getCursorSvgString(cursorType: CursorType, params: CursorSvgParams) {
	let body: string = '';

	switch (cursorType) {
		case 'hand':
			body = `
                <path
                    d="M6 14V6a2 2 0 0 1 4 0v-2a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15z"
                    stroke="none"
                />       
                <path 
                    fill="none" 
                    d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" 
                />
                <path 
                    fill="none" 
                    d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" 
                />
                <path 
                    fill="none" 
                    d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" 
                />
                <path 
                    fill="none" 
                    d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" 
                />`;
			break;
		case 'hand-grab':
			body = `
                <path
                    d="M2 14a2 2 0 0 1 4 0V9a2 2 0 0 1 4 0V8a2 2 0 0 1 4 0V9a2 2 0 0 1 4 0V11a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z"
                    stroke="none"
                />
                <path 
                    fill="none" 
                    d="M10 9.9V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v5" 
                />
                <path 
                    fill="none" 
                    d="M14 10V8a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" 
                />
                <path 
                    fill="none" 
                    d="M18 11.5V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4" 
                />
                <path 
                    fill="none" 
                    d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8 2 2 0 1 1 4 0" 
                />
                <path 
                    fill="none" 
                    d="M6 14a2 2 0 0 0-2-2a2 2 0 0 0-2 2" 
                />`;
			break;
		case 'eraser':
			body = `
                <path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" />
                <path d="m5.082 11.09 8.828 8.828" />`;
			break;
		case 'pen':
			body = `
                <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />`;
			break;
		case 'frame':
			body = `
                <line x1="18" y1="2" x2="18" y2="22" />
                <line x1="22" y1="18" x2="2" y2="18" />
                <line x1="22" y1="6" x2="2" y2="6" />
                <line x1="6" y1="2" x2="6" y2="22" />`;
			break;
		case 'plus':
			body = `
                <path d="M12 5v14" />
                <path d="M5 12h14" />`;
			break;
		case 'text':
			body = `
                <path fill="none" d="M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1" />
                <path fill="none" d="M7 22h1a4 4 0 0 0 4-4" />
                <path fill="none" d="M7 2h1a4 4 0 0 1 4 4" />`;
			break;
	}

	return `
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="${params.width}"
            height="${params.height}"
            fill="${params.fill}"
            stroke="${params.stroke}"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
        >
            ${body}
        </svg>`;
}

export function useCursorSvgDataUrls(params: CursorSvgParams) {
	const key = `${params.width}_${params.height}_${params.fill}_${params.stroke}`;
	const cached = cache.get(key);

	if (cached) {
		return cached;
	}

	const urls = {} as CursorSvgDataUrls;

	CURSOR_TYPE_VALUES.forEach(cursorType => {
		urls[cursorType] = svgStrToDataUrl(getCursorSvgString(cursorType, params));
	});

	cache.set(key, urls);

	return urls;
}
