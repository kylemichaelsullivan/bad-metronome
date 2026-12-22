import { pickOnColor } from './contrast';
import { crayonByIdOrNull, isCrayonId } from './crayola-64';
import type { ColorRole } from './contrast';
import type { CrayonId } from './crayola-64';

/** Brand defaults when prefs are unset (match `:root` in index.css). */
export const BRAND_DOMINANT_HEX = '#4168e1';
export const BRAND_SECONDARY_HEX = '#000000';

/** Explicit brand accents so swap can place Black on Dominant (null stays role-default). */
export const BRAND_ACCENT_IDS = ['bad-blue', 'bad-black'] as const;
export type BrandAccentId = (typeof BRAND_ACCENT_IDS)[number];

const BRAND_ACCENTS: Record<BrandAccentId, { hex: string; name: string }> = {
	'bad-blue': { hex: BRAND_DOMINANT_HEX, name: 'Bad Blue' },
	'bad-black': { hex: BRAND_SECONDARY_HEX, name: 'Bad Black' },
};

const ROLE_DEFAULT: Record<ColorRole, BrandAccentId> = {
	dominant: 'bad-blue',
	secondary: 'bad-black',
};

/** Stored accent: crayon, explicit brand token or null (role’s brand default). */
export type AccentColorId = CrayonId | BrandAccentId | null;

export function isBrandAccentId(value: string | null | undefined): value is BrandAccentId {
	return value === 'bad-blue' || value === 'bad-black';
}

export function parseAccentColorId(value: string | null): AccentColorId {
	if (value == null) return null;
	return isBrandAccentId(value) || isCrayonId(value) ? value : null;
}

/** Hex + display name for a stored accent (null / brand token / crayon). */
export function resolveAccentDisplay(
	id: AccentColorId,
	role: ColorRole,
): { hex: string; name: string } {
	const fallback = BRAND_ACCENTS[ROLE_DEFAULT[role]];
	if (id == null) return fallback;
	if (isBrandAccentId(id)) return BRAND_ACCENTS[id];
	return crayonByIdOrNull(id) ?? fallback;
}

/**
 * Exchange Dominant and Secondary. Unset role defaults become brand tokens so
 * brand colors can swap; canonical brand order collapses back to null/null.
 */
export function swapAccentColors(
	dominantId: AccentColorId,
	secondaryId: AccentColorId,
): { dominantId: AccentColorId; secondaryId: AccentColorId } {
	const nextDominant = secondaryId ?? ROLE_DEFAULT.secondary;
	const nextSecondary = dominantId ?? ROLE_DEFAULT.dominant;
	if (nextDominant === ROLE_DEFAULT.dominant && nextSecondary === ROLE_DEFAULT.secondary) {
		return { dominantId: null, secondaryId: null };
	}
	return { dominantId: nextDominant, secondaryId: nextSecondary };
}

export type ThemeMode = 'light' | 'dark';

/**
 * CSS custom properties for a palette, identical in Light and Dark Mode:
 * - `--c-primary` / `--c-on-primary`: Dominant exactly as picked and its readable ink.
 * - `--c-secondary` / `--c-on-secondary`: Secondary exactly as picked and its readable ink.
 */
export function colorPreferenceVars(
	dominantId: AccentColorId,
	secondaryId: AccentColorId,
): Record<string, string> {
	const dominant = resolveAccentDisplay(dominantId, 'dominant').hex;
	const secondary = resolveAccentDisplay(secondaryId, 'secondary').hex;
	return {
		'--c-primary': dominant,
		'--c-on-primary': pickOnColor(dominant),
		'--c-secondary': secondary,
		'--c-on-secondary': pickOnColor(secondary),
	};
}

/** Write the palette vars to `root` and tint the browser chrome (`theme-color`). */
export function applyColorPreferenceVars(
	dominantId: AccentColorId,
	secondaryId: AccentColorId,
	root: HTMLElement = document.documentElement,
): void {
	const vars = colorPreferenceVars(dominantId, secondaryId);
	for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);

	let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
	if (!meta) {
		meta = document.createElement('meta');
		meta.name = 'theme-color';
		document.head.appendChild(meta);
	}
	meta.content = vars['--c-primary'];
}
