import type { MouseEvent } from 'react';

import { useMetronome } from '../../context/Metronome';
import Flasher from '../Flasher';
import Slider from '../tempo/Slider';

function Body() {
	const { isRunning, stopIsRunning } = useMetronome();

	const handleClick = (e: MouseEvent<HTMLElement>) => {
		if (!isRunning) return;
		if (
			e.target instanceof Element &&
			e.target.closest('button, input, a, label, [role="button"], [role="slider"]')
		) {
			return;
		}
		stopIsRunning();
	};

	return (
		<main
			className='Body mx-auto flex max-w-7xl flex-col items-center justify-evenly p-4'
			onClick={handleClick}
		>
			<Flasher />
			<Slider />
		</main>
	);
}

export default Body;
