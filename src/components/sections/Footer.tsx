import ColorPickerButton from '../colors/ColorPickerButton';
import ThemeSelector from '../ThemeSelector';

const year = new Date().getFullYear();

function Footer() {
	return (
		<footer className='Footer grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-t-2 border-(--c-secondary) bg-(--c-wash) p-2'>
			<div className='justify-self-start'>
				<ThemeSelector />
			</div>
			<p className='text-center'>{`Beer City Bands © ${year}`}</p>
			<div className='justify-self-end'>
				<ColorPickerButton />
			</div>
		</footer>
	);
}

export default Footer;
