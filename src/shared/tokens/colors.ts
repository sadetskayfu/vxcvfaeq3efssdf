type Color =
	| 'white'
	| 'neutral-950'
	| 'neutral-900'
	| 'neutral-800'
	| 'neutral-300'
    | 'accent-500'
    | 'accent-500/10'
    | 'accent-700'
    | 'accent-700/10'

// prettier-ignore
export const COLORS: Record<Color, string> = {
    'white': '#fff',
    'neutral-950': '#0a0a0a',
    'neutral-900': '#171717',
    'neutral-800': '#262626',
    'neutral-300': '#d4d4d4',
    'accent-500': 'rgb(210, 187, 106)',
    'accent-500/10': 'rgba(210, 187, 106, 0.1)',
    'accent-700': 'rgb(249, 174, 6)',
    'accent-700/10': 'rgba(249, 174, 6, 0.1)'
};
