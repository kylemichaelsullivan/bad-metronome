/** WCAG 2.2 relative luminance and contrast helpers (ported from Poison Rhythm). */

/** WCAG 2.2 §1.4.6 Contrast (Enhanced) AAA — normal text. */
export const WCAG_AAA_TEXT = 7;
/** WCAG 2.2 §1.4.3 Contrast (Minimum) AA — normal text. */
export const WCAG_AA_TEXT = 4.5;
/** WCAG 2.2 §1.4.11 Non-text Contrast AA (also large-text AA floor). */
export const WCAG_AA_UI = 3;
/** Below the UI floor but still separable — letter grade D. */
export const CONTRAST_D_MIN = 2;

/** Page background behind borders (Secondary); palettes are graded against it. */
export const SURFACE_PAGE = '#ffffff';
/** Dark Mode page background; colors are lifted to stay legible on it. */
export const SURFACE_DARK = '#0d090e';
/** Unlit Flasher fill behind the beat flash (Dominant). */
export const SURFACE_UNLIT = '#000000';

/**
 * Minimum CIE76 ΔE before Dominant/Secondary are treated as indistinct.
 * Below this, the palette grade is F regardless of surface contrast.
 */
export const PAIR_SEPARATION_MIN = 12;

export type ColorRole = 'dominant' | 'secondary';
export type ContrastLevel = 'pass' | 'warn';
/** US letter grade from contrast: A ≥ 7, B ≥ 4.5, C ≥ 3, D ≥ 2, F below. */
export type ContrastGrade = 'A' | 'B' | 'C' | 'D' | 'F';

export type ContrastRating = {
	ratio: number;
	grade: ContrastGrade;
	/** `pass` when grade is A or B; otherwise `warn`. */
	level: ContrastLevel;
};

export function parseHexColor(hex: string): { r: number; g: number; b: number } {
	const normalized = hex.trim().replace(/^#/, '');
	if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
		throw new Error(`Invalid hex color: ${hex}`);
	}
	return {
		r: Number.parseInt(normalized.slice(0, 2), 16),
		g: Number.parseInt(normalized.slice(2, 4), 16),
		b: Number.parseInt(normalized.slice(4, 6), 16),
	};
}

function channelToLinear(channel: number): number {
	const c = channel / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
	const { r, g, b } = parseHexColor(hex);
	return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

export function contrastRatio(foreground: string, background: string): number {
	const l1 = relativeLuminance(foreground);
	const l2 = relativeLuminance(background);
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** D65 reference white for sRGB → Lab. */
const LAB_XN = 0.95047;
const LAB_YN = 1;
const LAB_ZN = 1.08883;

function hexToLab(hex: string): { L: number; a: number; b: number } {
	const { r, g, b } = parseHexColor(hex);
	const R = channelToLinear(r);
	const G = channelToLinear(g);
	const B = channelToLinear(b);
	const x = R * 0.4124564 + G * 0.3575761 + B * 0.1804375;
	const y = R * 0.2126729 + G * 0.7151522 + B * 0.072175;
	const z = R * 0.0193339 + G * 0.119192 + B * 0.9503041;
	const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (841 / 108) * t + 4 / 29);
	const fx = f(x / LAB_XN);
	const fy = f(y / LAB_YN);
	const fz = f(z / LAB_ZN);
	return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/** CIE76 ΔE — perceptual distance; identical colors are 0. */
export function deltaE76(hexA: string, hexB: string): number {
	const a = hexToLab(hexA);
	const b = hexToLab(hexB);
	return Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
}

/** Near-white or near-black ink, whichever reads better on `background`. */
export function pickOnColor(background: string, light = '#ffffff', dark = '#111111'): string {
	return contrastRatio(light, background) >= contrastRatio(dark, background) ? light : dark;
}

export function mixToward(hex: string, toward: 'black' | 'white', amount: number): string {
	const { r, g, b } = parseHexColor(hex);
	const t = toward === 'black' ? 0 : 255;
	const a = Math.min(1, Math.max(0, amount));
	const toHex = (channel: number) =>
		Math.round(channel * (1 - a) + t * a)
			.toString(16)
			.padStart(2, '0');
	return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Keep `foreground` when it already clears `minRatio` on `background`;
 * otherwise mix toward white or black just enough to meet the floor.
 */
export function ensureContrastOn(
	foreground: string,
	background: string,
	minRatio = WCAG_AA_UI,
): string {
	if (contrastRatio(foreground, background) >= minRatio) return foreground;
	const toward =
		contrastRatio(mixToward(foreground, 'white', 0.5), background) >=
		contrastRatio(mixToward(foreground, 'black', 0.5), background)
			? 'white'
			: 'black';
	let lo = 0;
	let hi = 1;
	let best = mixToward(foreground, toward, 1);
	for (let i = 0; i < 14; i++) {
		const mid = (lo + hi) / 2;
		const candidate = mixToward(foreground, toward, mid);
		if (contrastRatio(candidate, background) >= minRatio) {
			best = candidate;
			hi = mid;
		} else {
			lo = mid;
		}
	}
	return best;
}

export function gradeFromRatio(ratio: number): ContrastGrade {
	if (ratio >= WCAG_AAA_TEXT) return 'A';
	if (ratio >= WCAG_AA_TEXT) return 'B';
	if (ratio >= WCAG_AA_UI) return 'C';
	if (ratio >= CONTRAST_D_MIN) return 'D';
	return 'F';
}

export function ratingFromRatio(ratio: number): ContrastRating {
	const grade = gradeFromRatio(ratio);
	return { ratio, grade, level: contrastGradePasses(grade) ? 'pass' : 'warn' };
}

export function contrastGradePasses(grade: ContrastGrade): boolean {
	return grade === 'A' || grade === 'B';
}

/**
 * How well a color does its job in one role:
 * - **Dominant** flashes on the unlit (black) Flasher.
 * - **Secondary** draws borders on the white page.
 */
export function rateRoleContrast(hex: string, role: ColorRole): ContrastRating {
	return ratingFromRatio(contrastRatio(hex, role === 'dominant' ? SURFACE_UNLIT : SURFACE_PAGE));
}

/**
 * Palette grade: the weaker of Dominant and Secondary on their surfaces.
 * Near-identical pairs are F.
 */
export function ratePalette(dominantHex: string, secondaryHex: string): ContrastRating {
	if (deltaE76(dominantHex, secondaryHex) < PAIR_SEPARATION_MIN) {
		return { ratio: contrastRatio(dominantHex, secondaryHex), grade: 'F', level: 'warn' };
	}
	const dominant = rateRoleContrast(dominantHex, 'dominant');
	const secondary = rateRoleContrast(secondaryHex, 'secondary');
	return dominant.ratio <= secondary.ratio ? dominant : secondary;
}

/** Palette grade if `candidateHex` were picked for `role`, holding `partnerHex`. */
export function ratePaletteIfRolePicked(
	candidateHex: string,
	role: ColorRole,
	partnerHex: string,
): ContrastRating {
	return role === 'dominant'
		? ratePalette(candidateHex, partnerHex)
		: ratePalette(partnerHex, candidateHex);
}
