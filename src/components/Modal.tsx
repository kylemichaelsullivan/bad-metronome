import { useEffect, useId, useRef, type ReactNode } from 'react';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

type ModalProps = {
	open: boolean;
	title: string;
	onClose: () => void;
	children: ReactNode;
};

/**
 * Native `<dialog>` (focus trap, Escape, top layer). Key events stop here so
 * the window-level metronome shortcuts don’t fire while it is open.
 */
function Modal({ open, title, onClose, children }: ModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog
			ref={dialogRef}
			className='Modal m-auto w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-lg border-2 border-(--c-secondary) bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/50 dark:bg-gray-950 dark:text-gray-100 dark:backdrop:bg-black/70'
			aria-labelledby={titleId}
			onClose={onClose}
			onKeyDown={(e) => e.stopPropagation()}
			onKeyUp={(e) => e.stopPropagation()}
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose();
			}}
		>
			{open ? (
				<div className='flex max-h-[min(90dvh,48rem)] flex-col'>
					<div className='flex shrink-0 items-center justify-between gap-4 border-b-4 border-(--c-secondary) bg-(--c-primary) px-4 py-3 text-(--c-on-primary) sm:px-6'>
						<h2 id={titleId} className='text-2xl font-bold'>
							{title}
						</h2>
						<button
							type='button'
							className='flex size-10 cursor-pointer items-center justify-center rounded-full text-xl transition duration-300 hover:bg-(--c-secondary) hover:text-(--c-on-secondary)'
							title='Close'
							aria-label='Close'
							onClick={onClose}
						>
							<FontAwesomeIcon icon={faXmark} />
						</button>
					</div>
					<div className='min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6'>{children}</div>
				</div>
			) : null}
		</dialog>
	);
}

export default Modal;
