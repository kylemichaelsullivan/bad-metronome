import type { ContrastRating } from '../../lib/colors';
import { cx } from '../../lib/cx';

import ContrastGradeBadge from './ContrastGradeBadge';
import SelectionCheckMark from './SelectionCheckMark';

/** How strongly this swatch marks a current Dominant/Secondary pick. */
export type CrayonSwatchEmphasis = 'active' | 'partner' | 'none';

type CrayonSwatchProps = {
	name: string;
	hex: string;
	emphasis: CrayonSwatchEmphasis;
	/** Palette grade if this crayon is chosen for the active role. */
	rating: ContrastRating;
	roleLabel: string;
	partnerRoleLabel: string;
	onSelect: () => void;
};

function CrayonSwatch({
	name,
	hex,
	emphasis,
	rating,
	roleLabel,
	partnerRoleLabel,
	onSelect,
}: CrayonSwatchProps) {
	const isActive = emphasis === 'active';
	const isPartner = emphasis === 'partner';
	const provisional = rating.grade === 'D' || rating.grade === 'F';
	const statusHint = isActive
		? `, current ${roleLabel}`
		: isPartner
			? `, current ${partnerRoleLabel}`
			: '';

	return (
		<button
			type='button'
			className={cx(
				'CrayonSwatch relative aspect-square w-full cursor-pointer rounded-sm border-2 transition-[box-shadow,border-color,opacity,outline-color] hover:ring-2',
				isActive &&
					'z-20 border-solid border-black outline-3 outline-offset-2 outline-black dark:outline-white',
				isPartner &&
					'z-10 border-solid border-black outline-2 outline-offset-1 outline-black dark:outline-white',
				emphasis === 'none' && (provisional ? 'border-dashed border-gray-500' : 'border-gray-400'),
				emphasis === 'none' && rating.grade === 'F' && 'opacity-70',
			)}
			style={{ backgroundColor: hex }}
			title={`${name} — Grade ${rating.grade} (${rating.ratio.toFixed(1)}:1) if ${roleLabel}`}
			aria-label={`${name}, if chosen as ${roleLabel}: grade ${rating.grade}, ${rating.ratio.toFixed(1)} to 1${statusHint}`}
			aria-pressed={isActive}
			data-contrast-grade={rating.grade}
			data-swatch-emphasis={emphasis}
			data-testid={`crayon-swatch-${name.toLowerCase().replace(/\s+/g, '-')}`}
			onClick={onSelect}
		>
			<span className='pointer-events-none absolute top-0.5 right-0.5 z-10'>
				<ContrastGradeBadge grade={rating.grade} />
			</span>
			{isActive ? <SelectionCheckMark /> : null}
			{isPartner ? <SelectionCheckMark muted /> : null}
		</button>
	);
}

export default CrayonSwatch;
