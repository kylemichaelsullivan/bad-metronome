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
		<main className='Body flex w-full flex-1 flex-col p-3' onClick={handleClick}>
			<div className='Stage mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-evenly rounded-2xl border-4 border-(--c-primary) p-6'>
				<Flasher />
				<Slider />
			</div>
		</main>
	);
}

export default Body;
