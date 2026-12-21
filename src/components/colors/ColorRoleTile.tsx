import { pickOnColor } from '../../lib/colors';
import { cx } from '../../lib/cx';

type ColorRoleTileProps = {
	label: string;
	description: string;
	hex: string;
	name: string;
	selected: boolean;
	onSelect: () => void;
};

/** Selectable Dominant / Secondary role tile; the tray edits the selected role. */
function ColorRoleTile({ label, description, hex, name, selected, onSelect }: ColorRoleTileProps) {
	return (
		<button
			type='button'
			className={cx(
				'ColorRoleTile flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-between gap-1 rounded-lg border-2 px-3 py-2 text-center transition-[box-shadow,border-color,outline-color] hover:ring-2 sm:items-start sm:text-left',
				selected
					? 'z-10 border-black outline-3 outline-offset-2 outline-black dark:outline-white'
					: 'border-gray-400',
			)}
			style={{ backgroundColor: hex, color: pickOnColor(hex) }}
			aria-pressed={selected}
			aria-label={`${label} (${description}): ${name}`}
			title={`Choose ${label} Color: ${name}`}
			onClick={onSelect}
		>
			<span className='text-xs font-semibold tracking-wide uppercase opacity-90'>{label}</span>
			<span className='line-clamp-2 text-sm leading-tight font-medium break-words'>{name}</span>
		</button>
	);
}

export default ColorRoleTile;
