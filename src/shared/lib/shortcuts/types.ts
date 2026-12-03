export type ShortcutParams = {
	key?: string;
	key2?: string;
	code?: string;
	code2?: string;
	shift?: boolean;
	meta?: boolean;
	alt?: boolean;
};

export type Shortcut = {
	displayKeyshortcuts?: string;
	ariaKeyshortcuts?: string;
} & ShortcutParams;
