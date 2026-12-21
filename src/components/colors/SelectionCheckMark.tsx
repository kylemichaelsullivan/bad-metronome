import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

import { cx } from '../../lib/cx';

type SelectionCheckMarkProps = {
	/** Compact corner mark on swatches; larger inline mark on pairings. */
	size?: 'sm' | 'md';
	/** Softer mark for the non-editing role’s current color. */
	muted?: boolean;
	position?: 'corner' | 'inline';
};

/** Non-color selection cue (shape + ink chip). */
function SelectionCheckMark({
	size = 'sm',
	muted = false,
	position = 'corner',
}: SelectionCheckMarkProps) {
	return (
		<span
			className={cx(
				'SelectionCheckMark pointer-events-none z-20 flex shrink-0 items-center justify-center rounded-full bg-black text-white',
				position === 'corner' && 'absolute bottom-0.5 left-0.5',
				size === 'sm' ? 'size-3.5 text-[0.5rem]' : 'size-5 text-[0.65rem]',
				muted && 'opacity-60',
			)}
			aria-hidden='true'
		>
			<FontAwesomeIcon icon={faCheck} />
		</span>
	);
}

export default SelectionCheckMark;
