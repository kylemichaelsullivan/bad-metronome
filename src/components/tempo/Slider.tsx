import Range from './Range';
import BPM from './BPM';

function Slider() {
	return (
		<div className='Slider flex w-full items-center gap-4 px-2 py-3'>
			<Range />
			<BPM />
		</div>
	);
}

export default Slider;
