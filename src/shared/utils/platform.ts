interface NavigatorUAData {
	readonly brands: ReadonlyArray<{ brand: string; version: string }>;
	readonly mobile: boolean;
	readonly platform: string;
}

interface RawNavigatorData {
	readonly userAgent: string;
	readonly platform: string;
	readonly maxTouchPoints: number;
}

function readRawData(): RawNavigatorData {
	if (typeof navigator === 'undefined') {
		return { userAgent: '', platform: '', maxTouchPoints: 0 };
	}

	const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData | undefined })
		.userAgentData;

	if (uaData && Array.isArray(uaData.brands)) {
		return {
			userAgent: uaData.brands.map(({ brand, version }) => `${brand}/${version}`).join(' '),
			platform: uaData.platform ?? navigator.platform ?? '',
			maxTouchPoints: navigator.maxTouchPoints ?? 0,
		};
	}
	return {
		userAgent: navigator.userAgent,
		platform: navigator.platform ?? '',
		maxTouchPoints: navigator.maxTouchPoints ?? 0,
	};
}

const { userAgent, platform, maxTouchPoints } = readRawData();

const lowerUserAgent = userAgent.toLowerCase();
const lowerPlatform = platform.toLowerCase();

export const ios =
	/^i(os$|p)/.test(lowerPlatform) || (lowerPlatform === 'macintel' && maxTouchPoints > 1);

/** Android phones, tablets, and embedded Android browsers. */
const ANDROID_STRING = 'android';
export const android = lowerPlatform === ANDROID_STRING || lowerUserAgent.includes(ANDROID_STRING);

/** macOS desktop. Excludes iPadOS, which reports as `MacIntel`. */
export const mac = !ios && lowerPlatform.startsWith('mac');

/** Windows desktop. */
export const windows = lowerPlatform.startsWith('win');

/** Linux desktop (including Chrome OS). */
export const linux = !android && /^(linux|chrome os)/.test(lowerPlatform);

/** Any Apple OS (`mac || ios`). */
export const apple = mac || ios;
