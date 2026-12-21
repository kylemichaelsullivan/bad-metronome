import { useCallback, useEffect, useRef, useState, type FocusEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleHalfStroke, faMoon, faSun } from '@fortawesome/free-solid-svg-icons';

import { useTheme, type ThemePreference } from '../context/Theme';
import { cx } from '../lib/cx';

const OPTIONS: readonly { value: ThemePreference; label: string; icon: typeof faSun }[] = [
	{ value: 'light', label: 'Light Mode', icon: faSun },
	{ value: 'dark', label: 'Dark Mode', icon: faMoon },
	{ value: 'system', label: 'System Theme', icon: faCircleHalfStroke },
];

/** Minimum horizontal space (px) required to open the menu to the right cleanly. */
const MIN_RIGHT_SPACE = 116;

/** Grace period (ms) before closing on mouse leave so brief pointer drift doesn't dismiss the menu. */
const HOVER_CLOSE_DELAY = 450;

type OpenDirection = 'right' | 'up';

/** Single-button theme switcher showing the current state; opens right when space allows, otherwise upward. */
function ThemeSelector() {
	const { theme, setTheme } = useTheme();
	const [isOpen, setIsOpen] = useState(false);
	const [direction, setDirection] = useState<OpenDirection>('right');
	const containerRef = useRef<HTMLDivElement>(null);
	const closeTimeoutRef = useRef<number | null>(null);

	const currentOption = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[2];

	const cancelScheduledClose = useCallback(() => {
		if (closeTimeoutRef.current !== null) {
			window.clearTimeout(closeTimeoutRef.current);
			closeTimeoutRef.current = null;
		}
	}, []);

	const closeNow = useCallback(() => {
		cancelScheduledClose();
		setIsOpen(false);
	}, [cancelScheduledClose]);

	const scheduleClose = useCallback(() => {
		cancelScheduledClose();
		closeTimeoutRef.current = window.setTimeout(() => {
			setIsOpen(false);
			closeTimeoutRef.current = null;
		}, HOVER_CLOSE_DELAY);
	}, [cancelScheduledClose]);

	const computeDirection = useCallback((): OpenDirection => {
		const el = containerRef.current;
		if (!el) return 'right';

		const rect = el.getBoundingClientRect();
		let availableRight = window.innerWidth - rect.right - 12;

		const nextSibling = el.parentElement?.nextElementSibling;
		if (nextSibling) {
			const siblingRect = nextSibling.getBoundingClientRect();
			availableRight = Math.min(availableRight, siblingRect.left - rect.right - 12);
		}

		return availableRight >= MIN_RIGHT_SPACE ? 'right' : 'up';
	}, []);

	const openMenu = useCallback(() => {
		cancelScheduledClose();
		setDirection(computeDirection());
		setIsOpen(true);
	}, [cancelScheduledClose, computeDirection]);

	const handleToggle = () => {
		if (isOpen) {
			closeNow();
		} else {
			openMenu();
		}
	};

	const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
		if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
			closeNow();
		}
	};

	useEffect(() => cancelScheduledClose, [cancelScheduledClose]);

	useEffect(() => {
		if (!isOpen) return;

		const handleResize = () => {
			setDirection(computeDirection());
		};

		const handlePointerDown = (e: PointerEvent) => {
			if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
				closeNow();
			}
		};

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				closeNow();
			}
		};

		window.addEventListener('resize', handleResize);
		document.addEventListener('pointerdown', handlePointerDown);
		window.addEventListener('keydown', handleKeyDown);

		return () => {
			window.removeEventListener('resize', handleResize);
			document.removeEventListener('pointerdown', handlePointerDown);
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, [isOpen, computeDirection, closeNow]);

	return (
		<div
			ref={containerRef}
			className='ThemeSelector relative inline-flex items-center'
			onMouseEnter={openMenu}
			onMouseLeave={scheduleClose}
			onFocus={openMenu}
			onBlur={handleBlur}
		>
			<button
				type='button'
				className={cx(
					'flex size-8 cursor-pointer items-center justify-center rounded-full border border-(--c-secondary) text-sm transition duration-200',
					isOpen
						? 'bg-(--c-primary) text-(--c-on-primary)'
						: 'bg-transparent text-(--c-primary-ink) hover:bg-(--c-wash)',
				)}
				title={`Color Mode: ${currentOption.label}`}
				aria-label={`Color Mode: ${currentOption.label}`}
				aria-expanded={isOpen}
				aria-haspopup='menu'
				onClick={handleToggle}
			>
				<FontAwesomeIcon icon={currentOption.icon} />
			</button>

			{isOpen && (
				<div
					className={cx(
						'absolute z-20',
						direction === 'right'
							? 'bottom-0 left-full pt-5 pr-5 pb-0 pl-1.5'
							: 'bottom-full -left-2 pt-5 pr-5 pb-1.5 pl-2',
					)}
				>
					<div
						role='menu'
						aria-label='Color Mode'
						className={cx(
							'flex items-center gap-0.5 rounded-full border border-(--c-secondary) bg-white p-0.5 shadow-md dark:bg-[#0d090e]',
							direction === 'right' ? 'flex-row' : 'flex-col',
						)}
					>
						{OPTIONS.map((option) => {
							const selected = theme === option.value;
							return (
								<button
									key={option.value}
									type='button'
									role='menuitemradio'
									aria-checked={selected}
									className={cx(
										'flex size-7 cursor-pointer items-center justify-center rounded-full text-sm transition duration-200',
										selected
											? 'bg-(--c-primary) text-(--c-on-primary)'
											: 'text-gray-600 hover:bg-(--c-wash) hover:text-(--c-primary-ink) dark:text-gray-400',
									)}
									title={option.label}
									aria-label={option.label}
									onClick={() => {
										setTheme(option.value);
										closeNow();
									}}
								>
									<FontAwesomeIcon icon={option.icon} />
								</button>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
}

export default ThemeSelector;
