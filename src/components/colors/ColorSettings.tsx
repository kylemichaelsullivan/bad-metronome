import { useCallback, useState } from 'react';

import { useColors } from '../../context/Colors';
import {
	ratePalette,
	resolveAccentDisplay,
	type ColorPairing,
	type ColorRole,
	type CrayonId,
} from '../../lib/colors';

import ColorPairPreview from './ColorPairPreview';
import ContrastScoreMeter from './ContrastScoreMeter';
import CrayonTray from './CrayonTray';
import SuggestedPairings from './SuggestedPairings';

const ROLE_LABEL: Record<ColorRole, string> = { dominant: 'Dominant', secondary: 'Secondary' };

/** Color picker body. Owns which role the tray edits; prefs live in context. */
function ColorSettings() {
	const {
		dominantColor,
		secondaryColor,
		setDominantColor,
		setSecondaryColor,
		setColors,
		swapColors,
	} = useColors();
	const [role, setRole] = useState<ColorRole>('dominant');
	const partnerRole: ColorRole = role === 'dominant' ? 'secondary' : 'dominant';
	const dominant = resolveAccentDisplay(dominantColor, 'dominant');
	const secondary = resolveAccentDisplay(secondaryColor, 'secondary');

	const handleSelectCrayon = useCallback(
		(id: CrayonId) => (role === 'dominant' ? setDominantColor(id) : setSecondaryColor(id)),
		[role, setDominantColor, setSecondaryColor],
	);

	const handleApplyPairing = useCallback(
		(pairing: ColorPairing) => setColors(pairing.dominantId, pairing.secondaryId),
		[setColors],
	);

	return (
		<div className='ColorSettings flex flex-col gap-6'>
			<section className='flex flex-col gap-3' aria-label='Colors'>
				<ColorPairPreview
					role={role}
					onRoleChange={setRole}
					dominantColor={dominantColor}
					secondaryColor={secondaryColor}
					onSwap={swapColors}
				/>
				<ContrastScoreMeter
					rating={ratePalette(dominant.hex, secondary.hex)}
					dominantHex={dominant.hex}
					secondaryHex={secondary.hex}
				/>
				<CrayonTray
					role={role}
					activeId={role === 'dominant' ? dominantColor : secondaryColor}
					partnerId={role === 'dominant' ? secondaryColor : dominantColor}
					partnerHex={role === 'dominant' ? secondary.hex : dominant.hex}
					roleLabel={ROLE_LABEL[role]}
					partnerRoleLabel={ROLE_LABEL[partnerRole]}
					onSelect={handleSelectCrayon}
				/>
			</section>
			<section className='flex flex-col gap-3'>
				<h3 className='text-lg font-bold text-gray-700 dark:text-gray-200'>Suggested Pairings</h3>
				<SuggestedPairings
					dominantColor={dominantColor}
					secondaryColor={secondaryColor}
					onApply={handleApplyPairing}
				/>
			</section>
		</div>
	);
}

export default ColorSettings;
