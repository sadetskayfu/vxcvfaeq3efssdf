declare module 'svgcanvas' {
	export type SvgCanvasOptions = {
		width?: number;
		height?: number;
		enableMirroring?: boolean;
		document?: Document;
		ctx?: CanvasRenderingContext2D;
	};

	export class Context {
		constructor(options?: SvgCanvasOptions | number, height?: number);
		width: number;
		height: number;
		canvas: Context;
		getSvg(): SVGSVGElement;
		getSerializedSvg(fixNamedEntities?: boolean): string;
		drawImage(image: unknown, dx: number, dy: number, dw?: number, dh?: number): void;
		drawImage(
			image: unknown,
			sx: number,
			sy: number,
			sw: number,
			sh: number,
			dx: number,
			dy: number,
			dw: number,
			dh: number
		): void;
	}

	export class Element {}
}
