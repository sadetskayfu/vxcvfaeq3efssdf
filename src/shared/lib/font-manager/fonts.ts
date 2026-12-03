export type FontAsset = {
	family: string;
	weight: number;
	style: 'normal' | 'italic';
	url: string;
};

export const FONT_ASSETS = [
	{
		family: 'Roboto',
		weight: 400,
		style: 'normal',
		url: '/fonts/Roboto-Regular.ttf',
	},
	{
		family: 'Roboto',
		weight: 700,
		style: 'normal',
		url: '/fonts/Roboto-Bold.ttf',
	},
	{
		family: 'Roboto',
		weight: 400,
		style: 'italic',
		url: '/fonts/Roboto-Italic.ttf',
	},
] as const satisfies readonly FontAsset[];
