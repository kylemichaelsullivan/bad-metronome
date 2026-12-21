import {
	pairingMatchesSelection,
	resolveAccentDisplay,
	SUGGESTED_PAIRINGS,
	type AccentColorId,
	type ColorPairing,
} from '../../lib/colors';
import { cx } from '../../lib/cx';

import SelectionCheckMark from './SelectionCheckMark';

type SuggestedPairingsProps = {
	dominantColor: AccentColorId;
	secondaryColor: AccentColorId;
	onApply: (pairing: ColorPairing) => void;
};

/** Brand default plus curated pairs that grade A or B. */
function SuggestedPairings({ dominantColor, secondaryColor, onApply }: SuggestedPairingsProps) {
	return (
		<ul className='SuggestedPairings flex flex-col gap-2'>
			{SUGGESTED_PAIRINGS.map((pairing) => {
				const selected = pairingMatchesSelection(pairing, dominantColor, secondaryColor);
				const dominant = resolveAccentDisplay(pairing.dominantId, 'dominant');
				const secondary = resolveAccentDisplay(pairing.secondaryId, 'secondary');
				return (
					<li key={pairing.id}>
						<button
							type='button'
							className={cx(
								'SuggestedPairing relative flex w-full cursor-pointer items-center gap-3 rounded-lg border-2 px-3 py-2 text-left transition-[colors,box-shadow,outline-color] hover:ring-2',
								selected
									? 'z-10 border-black bg-gray-200 outline-3 outline-offset-2 outline-black dark:border-white dark:bg-gray-800 dark:outline-white'
									: 'border-gray-400 bg-gray-100 dark:border-gray-700 dark:bg-gray-900',
							)}
							aria-pressed={selected}
							onClick={() => onApply(pairing)}
						>
							<span
								className='flex shrink-0 overflow-hidden rounded-full border-2 border-black'
								aria-hidden='true'
							>
								<span className='block h-8 w-5' style={{ backgroundColor: dominant.hex }} />
								<span className='block h-8 w-5' style={{ backgroundColor: secondary.hex }} />
							</span>
							<span className='flex min-w-0 flex-1 flex-col gap-0.5'>
								<span className='text-sm font-medium'>
									{pairing.label}
									{pairing.recommended ? ' · Default' : ''}
								</span>
								<span className='text-xs text-gray-700 dark:text-gray-300'>{pairing.caption}</span>
							</span>
							{selected ? <SelectionCheckMark size='md' position='inline' /> : null}
						</button>
					</li>
				);
			})}
		</ul>
	);
}

export default SuggestedPairings;
