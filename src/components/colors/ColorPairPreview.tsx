import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRightLeft } from '@fortawesome/free-solid-svg-icons';

import { resolveAccentDisplay, type AccentColorId, type ColorRole } from '../../lib/colors';

import ColorRoleTile from './ColorRoleTile';

type ColorPairPreviewProps = {
	role: ColorRole;
	onRoleChange: (role: ColorRole) => void;
	dominantColor: AccentColorId;
	secondaryColor: AccentColorId;
	onSwap: () => void;
};

/** Role tiles, swap and a mini metronome painted with the current pair. */
function ColorPairPreview({
	role,
	onRoleChange,
	dominantColor,
	secondaryColor,
	onSwap,
}: ColorPairPreviewProps) {
	const dominant = resolveAccentDisplay(dominantColor, 'dominant');
	const secondary = resolveAccentDisplay(secondaryColor, 'secondary');

	return (
		<div className='ColorPairPreview flex flex-col gap-3'>
			<fieldset className='grid min-w-0 grid-cols-1 items-stretch gap-1.5 border-0 p-0 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-2'>
				<legend className='sr-only'>Color Role</legend>
				<ColorRoleTile
					label='Dominant'
					description='beat flash'
					hex={dominant.hex}
					name={dominant.name}
					selected={role === 'dominant'}
					onSelect={() => onRoleChange('dominant')}
				/>
				<div className='flex justify-center'>
					<button
						type='button'
						className='SwapColorRoles flex size-10 cursor-pointer items-center justify-center rounded-full border border-black bg-white transition duration-300 hover:bg-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:hover:bg-gray-800'
						title='Swap Dominant and Secondary'
						aria-label='Swap Dominant and Secondary'
						onClick={onSwap}
					>
						<FontAwesomeIcon icon={faRightLeft} />
					</button>
				</div>
				<ColorRoleTile
					label='Secondary'
					description='borders'
					hex={secondary.hex}
					name={secondary.name}
					selected={role === 'secondary'}
					onSelect={() => onRoleChange('secondary')}
				/>
			</fieldset>
			<div
				className='ColorPairPlayPreview flex flex-col overflow-hidden rounded-lg border-2'
				style={{ borderColor: secondary.hex }}
				aria-hidden='true'
				data-testid='color-pair-play-preview'
			>
				<div
					className='h-3 border-b-2'
					style={{
						borderColor: secondary.hex,
						backgroundColor: dominant.hex,
					}}
				/>
				<div
					className='m-1.5 flex items-center justify-center gap-6 rounded-md border-2 p-3'
					style={{ backgroundColor: secondary.hex, borderColor: dominant.hex }}
				>
					<span
						className='size-10 rounded-full bg-white dark:bg-black'
						style={{ boxShadow: `0 0 0 3px ${dominant.hex}` }}
						title='Unlit'
					/>
					<span
						className='size-10 rounded-full'
						style={{ backgroundColor: dominant.hex }}
						title='Beat'
					/>
				</div>
				<div
					className='h-3 border-t-2'
					style={{
						borderColor: dominant.hex,
						backgroundColor: secondary.hex,
					}}
				/>
			</div>
		</div>
	);
}

export default ColorPairPreview;
