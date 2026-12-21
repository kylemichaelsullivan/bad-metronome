import { resolveAccentDisplay } from './accents';
import { contrastGradePasses, ratePalette } from './contrast';
import type { AccentColorId } from './accents';
import type { CrayonId } from './crayola-64';

export type ColorPairing = {
	id: string;
	label: string;
	caption: string;
	/** null = Bad Metronome brand defaults (CSS tokens). */
	dominantId: CrayonId | null;
	secondaryId: CrayonId | null;
	recommended?: boolean;
};

export const BRAND_PAIRING: ColorPairing = {
	id: 'brand',
	label: 'Bad Metronome',
	caption: 'Blue flash, black borders.',
	dominantId: null,
	secondaryId: null,
	recommended: true,
};

/** Candidate pairs; only those grading A or B survive {@link suggestPairings}. */
export const CURATED_PAIRINGS: readonly ColorPairing[] = [
	{
		id: 'yellow-black',
		label: 'Yellow & Black',
		caption: 'Yellow flash, black borders.',
		dominantId: 'yellow',
		secondaryId: 'black',
	},
	{
		id: 'sky-blue-indigo',
		label: 'Sky Blue & Indigo',
		caption: 'Sky blue flash, indigo borders.',
		dominantId: 'sky-blue',
		secondaryId: 'blue-violet',
	},
	{
		id: 'orange-black',
		label: 'Orange & Black',
		caption: 'Orange flash, black borders.',
		dominantId: 'orange',
		secondaryId: 'black',
	},
	{
		id: 'carnation-pink-plum',
		label: 'Carnation Pink & Plum',
		caption: 'Pink flash, plum borders.',
		dominantId: 'carnation-pink',
		secondaryId: 'plum',
	},
	{
		id: 'granny-smith-apple-sepia',
		label: 'Granny Smith Apple & Sepia',
		caption: 'Green flash, sepia borders.',
		dominantId: 'granny-smith-apple',
		secondaryId: 'sepia',
	},
	{
		id: 'dandelion-brick-red',
		label: 'Dandelion & Brick Red',
		caption: 'Gold flash, brick borders.',
		dominantId: 'dandelion',
		secondaryId: 'brick-red',
	},
];

export function pairingPassesA11y(pairing: ColorPairing): boolean {
	const dominant = resolveAccentDisplay(pairing.dominantId, 'dominant');
	const secondary = resolveAccentDisplay(pairing.secondaryId, 'secondary');
	return contrastGradePasses(ratePalette(dominant.hex, secondary.hex).grade);
}

/** Brand first, then curated pairs at grade A or B. */
export function suggestPairings(): ColorPairing[] {
	return [BRAND_PAIRING, ...CURATED_PAIRINGS.filter(pairingPassesA11y)];
}

export const SUGGESTED_PAIRINGS: readonly ColorPairing[] = suggestPairings();

export function pairingMatchesSelection(
	pairing: ColorPairing,
	dominantId: AccentColorId,
	secondaryId: AccentColorId,
): boolean {
	return pairing.dominantId === dominantId && pairing.secondaryId === secondaryId;
}
