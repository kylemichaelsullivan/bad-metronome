import { useState } from 'react';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPalette } from '@fortawesome/free-solid-svg-icons';

import Modal from '../Modal';

import ColorSettings from './ColorSettings';

/** Footer corner button that opens the color picker modal. */
function ColorPickerButton() {
	const [open, setOpen] = useState(false);

	return (
		<>
			<button
				type='button'
				className='ColorPickerButton flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-(--c-on-secondary) bg-(--c-primary) text-base text-(--c-on-primary) transition duration-300 hover:scale-105'
				title='Colors'
				aria-label='Colors'
				aria-haspopup='dialog'
				onClick={() => setOpen(true)}
			>
				<FontAwesomeIcon icon={faPalette} />
			</button>
			<Modal open={open} title='Colors' onClose={() => setOpen(false)}>
				<ColorSettings />
			</Modal>
		</>
	);
}

export default ColorPickerButton;
