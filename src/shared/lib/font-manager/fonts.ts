export type FontAsset = {
	family: string;
	weight: number;
	style: 'normal' | 'italic';
	url: string;
};

export const FONT_FAMILY = {
	ShantellSans: 'Shantell Sans',
}

export const FONT_ASSETS: FontAsset[] = [
	{
		family: FONT_FAMILY.ShantellSans,
		weight: 400,
		style: 'normal',
		url: '/fonts/shantell-sans/woff2/shantell-sans-regular.woff2',
	},
	{
		family: FONT_FAMILY.ShantellSans,
		weight: 700,
		style: 'normal',
		url: '/fonts/shantell-sans/woff2/shantell-sans-bold.woff2',
	},
	{
		family: FONT_FAMILY.ShantellSans,
		weight: 400,
		style: 'italic',
		url: '/fonts/shantell-sans/woff2/shantell-sans-regular-italic.woff2',
	},
	{
		family: FONT_FAMILY.ShantellSans,
		weight: 700,
		style: 'italic',
		url: '/fonts/shantell-sans/woff2/shantell-sans-bold-italic.woff2',
	},
];