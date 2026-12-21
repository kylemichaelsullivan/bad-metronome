import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';

import { useMetronome } from '../context/Metronome';

function Flasher() {
	const { bpm, isRunning, startIsRunning, setBpm } = useMetronome();
	const [isLit, setIsLit] = useState(false);
	const [beatCount, setBeatCount] = useState(0);
	const [taps, setTaps] = useState<number[]>([]);

	const audioCtxRef = useRef<AudioContext | null>(null);
	const flashTimeoutRef = useRef<number | null>(null);

	const averagesDenominator = 3; // lower: easier to set; higher: more timestamps
	const pulse = (60 / bpm) * 1000; // the metronome's period (in ms)
	const flashDuration = Math.min(160, Math.max(55, Math.round(pulse * 0.45)));

	const getAudioContext = useCallback(() => {
		if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
			audioCtxRef.current = new AudioContext();
		}
		const ctx = audioCtxRef.current;
		if (ctx.state === 'suspended') {
			void ctx.resume();
		}
		return ctx;
	}, []);

	const beep = useCallback(() => {
		const ctx = getAudioContext();
		const now = ctx.currentTime;

		// Crisp woodblock-style body with subtle pitch drop
		const bodyOsc = ctx.createOscillator();
		const bodyGain = ctx.createGain();
		bodyOsc.type = 'triangle';
		bodyOsc.frequency.setValueAtTime(1000, now);
		bodyOsc.frequency.exponentialRampToValueAtTime(650, now + 0.025);

		bodyGain.gain.setValueAtTime(0.0001, now);
		bodyGain.gain.linearRampToValueAtTime(0.55, now + 0.002);
		bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

		bodyOsc.connect(bodyGain);
		bodyGain.connect(ctx.destination);
		bodyOsc.start(now);
		bodyOsc.stop(now + 0.055);

		// Short high-frequency transient for percussive attack definition
		const clickOsc = ctx.createOscillator();
		const clickGain = ctx.createGain();
		clickOsc.type = 'sine';
		clickOsc.frequency.setValueAtTime(2200, now);

		clickGain.gain.setValueAtTime(0.0001, now);
		clickGain.gain.linearRampToValueAtTime(0.25, now + 0.001);
		clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

		clickOsc.connect(clickGain);
		clickGain.connect(ctx.destination);
		clickOsc.start(now);
		clickOsc.stop(now + 0.018);
	}, [getAudioContext]);

	const flash = useCallback(() => {
		if (flashTimeoutRef.current !== null) {
			window.clearTimeout(flashTimeoutRef.current);
		}
		setIsLit(true);
		setBeatCount((c) => c + 1);
		flashTimeoutRef.current = window.setTimeout(() => {
			setIsLit(false);
			flashTimeoutRef.current = null;
		}, flashDuration);
	}, [flashDuration]);

	const beat = useCallback(() => {
		beep();
		flash();
	}, [beep, flash]);

	const moreThanASecond = (t: number) => t > 1000;
	const clearTaps = () => setTaps([]);

	const tryAverage = () => {
		const diffs = [];
		taps.splice(0, taps.length - (averagesDenominator ?? 3));

		if (taps.length > 1) {
			for (let i = 0; i <= taps.length - 2; i++) {
				const diff: number = +taps[i + 1] - +taps[i];
				if (moreThanASecond(diff)) {
					clearTaps();
				} else {
					diffs.push(diff);
					diffs.splice(0, diffs.length - 2);
					setBpm(
						Math.round(
							60000 / (diffs.reduce((accumulator, value) => accumulator + value, 0) / diffs.length),
						),
					);
				}
			}
		}
	};

	function handleMouseDown() {
		taps.push(Date.now());
		startIsRunning();
		setTaps(taps);
		tryAverage();
	}

	useEffect(() => {
		if (!isRunning) {
			if (flashTimeoutRef.current !== null) {
				window.clearTimeout(flashTimeoutRef.current);
				flashTimeoutRef.current = null;
			}
			return;
		}

		// Start immediately on the first tick, then keep drift-compensated tempo
		let nextBeatTime = performance.now();
		let timerId: number;

		const scheduleNext = () => {
			const delay = Math.max(0, nextBeatTime - performance.now());
			timerId = window.setTimeout(() => {
				beat();
				nextBeatTime += pulse;
				scheduleNext();
			}, delay);
		};

		scheduleNext();

		return () => {
			window.clearTimeout(timerId);
		};
	}, [isRunning, pulse, beat]);

	useEffect(() => {
		return () => {
			if (flashTimeoutRef.current !== null) {
				window.clearTimeout(flashTimeoutRef.current);
			}
			if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
				void audioCtxRef.current.close();
			}
		};
	}, []);

	return (
		<button
			type='button'
			className={`Flasher${
				isRunning && isLit ? ' is-lit' : ''
			} h-14 w-14 cursor-pointer rounded-full border border-(--c-secondary) hover:ring-2 hover:ring-(--c-primary-ink)`}
			style={{ '--flash-duration': `${flashDuration}ms` } as CSSProperties}
			data-beat={beatCount}
			title='Tap Tempo'
			onMouseDown={handleMouseDown}
		></button>
	);
}

export default Flasher;
