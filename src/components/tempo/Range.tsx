import type { CSSProperties } from 'react';

import { useMetronome } from '../../context/Metronome';

const RANGE_MIN = 5;
const RANGE_MAX = 250;

function Range() {
	const { bpm, handleBpmChange } = useMetronome();
	const progress = ((bpm - RANGE_MIN) / (RANGE_MAX - RANGE_MIN)) * 100;

	return (
		<input
			type='range'
			className='Range flex-1 cursor-pointer'
			style={{ '--range-progress': `${Math.min(100, Math.max(0, progress))}%` } as CSSProperties}
			name='BPM'
			min={RANGE_MIN}
			max={RANGE_MAX}
			step={5}
			title='Select Tempo'
			onChange={(e) => handleBpmChange(parseInt(e.target.value))}
			value={bpm}
			id='bpm-slider'
		/>
	);
}

export default Range;
