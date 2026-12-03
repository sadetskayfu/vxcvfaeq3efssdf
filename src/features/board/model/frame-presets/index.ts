export const FRAME_PRESET_CATEGORIES = [
	'Print',
	'Video',
	'Youtube',
	'Instagram',
	'Facebook',
	'LinkedIn',
	'Twitter',
] as const;

export const FRAME_PRESET_KEYS = [
	'print_a4_portrait',
	'print_a4_landscape',
	'print_a3',
	'video_full_hd',
	'video_4k_uhd',
	'video_vertical_hd',
	'video_square_hd',
	'youtube_thumbnail',
	'youtube_channel',
	'youtube_short',
	'instagram_post',
	'instagram_story',
	'instagram_ad',
	'facebook_post_landscape',
	'facebook_post_square',
	'facebook_cover',
	'linkedIn_post',
	'linkedIn_banner',
	'linkedIn_square',
	'twitter_post',
	'twitter_header',
	'twitter_square',
] as const;

export type FramePresetCategory = (typeof FRAME_PRESET_CATEGORIES)[number];
export type FramePresetKey = (typeof FRAME_PRESET_KEYS)[number];
export type FramePreset = {
	key: FramePresetKey;
	label: string;
	width: number;
	height: number;
	unit: 'px' | 'cm';
};

export const FRAME_PRESETS_BY_CATEGORIES: Record<FramePresetCategory, FramePreset[]> = {
	Print: [
		{ key: 'print_a4_portrait', label: 'A4 Portrait', width: 21, height: 29.7, unit: 'cm' },
		{ key: 'print_a4_landscape', label: 'A4 Landscape', width: 29.7, height: 21, unit: 'cm' },
		{ key: 'print_a3', label: 'A3', width: 29.7, height: 42, unit: 'cm' },
	],
	Video: [
		{ key: 'video_full_hd', label: 'Full HD', width: 1920, height: 1080, unit: 'px' },
		{ key: 'video_4k_uhd', label: '4K UHD', width: 3840, height: 2160, unit: 'px' },
		{ key: 'video_vertical_hd', label: 'Vertical HD', width: 1080, height: 1920, unit: 'px' },
		{ key: 'video_square_hd', label: 'Square HD', width: 1080, height: 1080, unit: 'px' },
	],
	Youtube: [
		{ key: 'youtube_thumbnail', label: 'Thumbnail', width: 1280, height: 720, unit: 'px' },
		{ key: 'youtube_channel', label: 'Channel', width: 2560, height: 1440, unit: 'px' },
		{ key: 'youtube_short', label: 'Short', width: 1080, height: 1920, unit: 'px' },
	],
	Instagram: [
		{ key: 'instagram_post', label: 'Post', width: 1080, height: 1080, unit: 'px' },
		{ key: 'instagram_story', label: 'Story', width: 1080, height: 1920, unit: 'px' },
		{ key: 'instagram_ad', label: 'Ad', width: 1080, height: 1080, unit: 'px' },
	],
	Facebook: [
		{
			key: 'facebook_post_landscape',
			label: 'Post (Landscape)',
			width: 1200,
			height: 630,
			unit: 'px',
		},
		{ key: 'facebook_post_square', label: 'Post (Square)', width: 1080, height: 1080, unit: 'px' },
		{ key: 'facebook_cover', label: 'Cover', width: 815, height: 315, unit: 'px' },
	],
	LinkedIn: [
		{ key: 'linkedIn_post', label: 'Post', width: 1200, height: 627, unit: 'px' },
		{ key: 'linkedIn_banner', label: 'Banner', width: 1584, height: 396, unit: 'px' },
		{ key: 'linkedIn_square', label: 'Square', width: 1080, height: 1080, unit: 'px' },
	],
	Twitter: [
		{ key: 'twitter_post', label: 'Post', width: 1600, height: 900, unit: 'px' },
		{ key: 'twitter_header', label: 'Header', width: 1500, height: 500, unit: 'px' },
		{ key: 'twitter_square', label: 'Square', width: 1080, height: 1080, unit: 'px' },
	],
};

export const FRAME_PRESETS_BY_KEYS: Record<FramePresetKey, FramePreset> = Object.fromEntries(
	Object.values(FRAME_PRESETS_BY_CATEGORIES)
		.flat()
		.map(frame => [frame.key, frame])
) as Record<FramePresetKey, FramePreset>;
