import { useId } from 'react';

import { rateRoleContrast, type ContrastRating } from '../../lib/colors';

type ContrastScoreMeterProps = {
	rating: ContrastRating;
	dominantHex: string;
	secondaryHex: string;
};

/** Palette grade for the chosen pair, with the two ratios it is built from. */
function ContrastScoreMeter({ rating, dominantHex, secondaryHex }: ContrastScoreMeterProps) {
	const captionId = useId();
	const flash = rateRoleContrast(dominantHex, 'dominant');
	const borders = rateRoleContrast(secondaryHex, 'secondary');

	return (
		<div className='ContrastScoreMeter flex flex-col gap-1'>
			<div
				className='flex items-center justify-between gap-3 rounded-md border-2 border-black bg-gray-100 px-3 py-2 text-gray-950'
				role='status'
				aria-label={`Contrast grade ${rating.grade}, ${rating.ratio.toFixed(1)} to 1`}
				aria-describedby={captionId}
				data-testid='contrast-score-meter'
				data-contrast-grade={rating.grade}
				data-contrast={rating.level}
			>
				<span className='text-sm font-semibold'>Contrast</span>
				<span className='flex items-center gap-2'>
					<span className='text-lg leading-none font-bold tabular-nums'>
						{rating.ratio.toFixed(1)}:1
					</span>
					<span className='text-2xl leading-none font-black tracking-tight tabular-nums'>
						{rating.grade}
					</span>
				</span>
			</div>
			<p id={captionId} className='text-xs text-gray-600 dark:text-gray-400'>
				{`Weaker of flash on the unlit circle (${flash.ratio.toFixed(1)}:1) and borders on the light page (${borders.ratio.toFixed(1)}:1). Prefer A or B. Dark Mode lifts colors that would fade.`}
			</p>
		</div>
	);
}

export default ContrastScoreMeter;
