import { useMetronome } from '../../context/Metronome';

import Title from '../Title';
import Play from '../Play';

function Header() {
	const { isRunning, toggleIsRunning } = useMetronome();

	return (
		<header
			className='Header flex h-20 cursor-pointer items-center justify-center gap-3 border-b-4 border-(--c-secondary) p-2'
			title={`Click to ${isRunning ? 'Stop' : 'Start'}`}
			onClick={toggleIsRunning}
		>
			<Title />
			<Play />
		</header>
	);
}

export default Header;
