import { TOKENS } from '@/shared/tokens';

export const BOARD_TOKENS = {
	Grid: {
		Fill_Dark: TOKENS.Colors.Neutral_800,
		Fill_Light: TOKENS.Colors.White,
		Stroke_Dark: TOKENS.Colors.Neutral_950,
		Stroke_Light: TOKENS.Colors.Neutral_300,
	},
	Transformer: {
		AnchorSize: 15,
		AnchorOffset: 30,
		AnchorCornerRadius: 15,
		RotaterSize: 20,
		StrokeWidth: TOKENS.StrokeWidth.Base,
		Stroke_Dark: TOKENS.Colors.Accent_500,
		Stroke_Light: TOKENS.Colors.Accent_700,
	},
	SelectionRect: {
		StrokeWidth: TOKENS.StrokeWidth.Base,
		Fill_Dark: TOKENS.Colors.Accent_500_10,
		Fill_Light: TOKENS.Colors.Accent_700_10,
		Stroke_Dark: TOKENS.Colors.Accent_500,
		Stroke_Light: TOKENS.Colors.Accent_700,
	},
	SelectionOverlay: {
		StrokeWidth: TOKENS.StrokeWidth.Base,
		Stroke_Dark: TOKENS.Colors.Accent_500,
		Stroke_Light: TOKENS.Colors.Accent_700,
	},
	CreationNodePlaceholder: {
		StrokeWidth: TOKENS.StrokeWidth.Base,
		Fill_Dark: TOKENS.Colors.Accent_500_10,
		Fill_Light: TOKENS.Colors.Accent_700_10,
		Stroke_Dark: TOKENS.Colors.Accent_500,
		Stroke_Light: TOKENS.Colors.Accent_700,
	},
	Frame: {
		Stroke: TOKENS.Colors.Neutral_400,
		StrokeWidth: TOKENS.StrokeWidth.Small,
	},
	ContainerLabel: {
		Gap: 10,
		FontSize: TOKENS.FontSize.Base,
		FontFamily: TOKENS.FontFamily.Base,
		Color: TOKENS.Colors.Neutral_400,
	},
};
