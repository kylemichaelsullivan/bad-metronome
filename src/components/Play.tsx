import { useMetronome } from '../context/Metronome';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPause, faPlay } from '@fortawesome/free-solid-svg-icons';

function Play() {
	const { isRunning } = useMetronome();

	return (
		<FontAwesomeIcon
			icon={isRunning ? faPause : faPlay}
			className='Play size-5 self-center rounded-full border-2 border-(--c-on-primary) bg-(--c-secondary) p-2 text-center text-xl text-(--c-on-secondary) shadow-sm transition duration-300 hover:scale-105'
		/>
	);
}

export default Play;
