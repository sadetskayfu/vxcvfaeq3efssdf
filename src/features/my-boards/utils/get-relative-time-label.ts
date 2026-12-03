export function getRelativeTimeLabel(
	isoDate: string,
	locale: 'ru' | 'en',
	maxDays: number = 7
): string {
	if (!isoDate) {
		return locale === 'ru' ? 'Никогда' : 'Never';
	}

	const date = new Date(isoDate);

	if (isNaN(date.getTime())) {
		return locale === 'ru' ? 'Неверная дата' : 'Invalid date';
	}

	// Берём сегодняшнюю дату без времени (локальный часовой пояс)
	const now = new Date();
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());

	// Разница в днях (целое число)
	const diffDays = Math.floor((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));

	// Если дата в будущем или старше maxDays — показываем дату
	if (diffDays < 0 || diffDays > maxDays) {
		return formatDate(date); // DD.MM.YYYY — общий для обоих языков
	}

	if (locale === 'ru') {
		return getRussianLabel(diffDays);
	} else {
		return getEnglishLabel(diffDays);
	}
}

/** Форматирует дату как DD.MM.YYYY */
function formatDate(date: Date): string {
	const day = String(date.getDate()).padStart(2, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const year = date.getFullYear();
	return `${day}.${month}.${year}`;
}

function getEnglishLabel(diffDays: number): string {
	if (diffDays === 0) return 'Today';
	if (diffDays === 1) return 'Yesterday';

	return `${diffDays} days ago`;
}

function getRussianLabel(diffDays: number): string {
	if (diffDays === 0) return 'Сегодня';
	if (diffDays === 1) return 'Вчера';

	const lastDigit = diffDays % 10;
	const lastTwoDigits = diffDays % 100;

	let word: string;
	if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
		word = 'дней';
	} else if (lastDigit === 1) {
		word = 'день'; // но мы уже обработали diffDays===1, но на всякий случай
	} else if (lastDigit >= 2 && lastDigit <= 4) {
		word = 'дня';
	} else {
		word = 'дней';
	}

	return `${diffDays} ${word} назад`;
}
