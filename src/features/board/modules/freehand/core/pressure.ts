/** Давление события указателя: настоящее у пера, иначе `null` (нажим имитирует perfect-freehand). */
export function getPointerPressure(event: { pointerType?: string; pressure: number }): number | null {
	if (event.pointerType === 'pen' && event.pressure > 0) {
		return Math.min(1, event.pressure);
	}

	return null;
}
