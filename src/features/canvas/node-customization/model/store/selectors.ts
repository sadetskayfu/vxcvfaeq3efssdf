import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { templateStore } from '@/features/templates';
import { applyOpacityToColor } from '../helpers/apply-opacity-to-color';
import type { TemplateColorValue } from '@/features/templates';

export const getColor = atomFamily(
	({ value, opacity }: { value: TemplateColorValue | null; opacity: number }) =>
		atom(get => {
			if (value === null) {
				return 'transparent';
			}

			const templateColors = get(templateStore.templateColors);

			const rgb = templateColors[value].rgb;
			const rgba = applyOpacityToColor(rgb, opacity);

			return rgba;
		}),
	(a, b) => a.value === b.value && a.opacity === b.opacity
);
