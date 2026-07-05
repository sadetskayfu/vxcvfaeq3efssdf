import { atom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { DEFAULT_TEMPLATE } from '../default-template';
import { activeTemplateIdAtom, templatesAtom } from './state';
import type { Template, TemplateColor, TemplateColorValue } from '../types';
import type { Color } from '@/features/board/model/node-customization';

export const templatesArrayReverse = atom(get => {
	const templates = get(templatesAtom);

	return [...templates].reverse();
});

export const activeTemplate = atom(get => {
	const templates = get(templatesAtom);
	const activeTemplateId = get(activeTemplateIdAtom);

	if (!activeTemplateId) {
		return DEFAULT_TEMPLATE;
	}

	let findedTemplate: Template | null = null;

	templates.forEach(template => {
		if (template.id === activeTemplateId) {
			findedTemplate = template;
			return;
		}
	});

	return findedTemplate ?? DEFAULT_TEMPLATE;
});

export const templateColors = atom(get => {
	const template = get(activeTemplate);

	return template.colors;
});

export const templateColorsArray = atom(get => {
	const colors = get(templateColors);

	return Object.values(colors);
});

export const colorHexByColorValue = atomFamily((colorValue: Color) =>
	atom(get => {
		if (colorValue === null) {
			return undefined;
		}

		const colors = get(templateColors);

		return colors[colorValue].hex;
	})
);

export const activeTemplateName = atom(get => {
	const template = get(activeTemplate);

	return template.name;
});
