import { contrastGradePasses, type ContrastGrade } from '../../lib/colors';
import { cx } from '../../lib/cx';

function gradeBadgeChrome(grade: ContrastGrade): string {
	if (contrastGradePasses(grade)) return 'bg-gray-950 text-white';
	if (grade === 'C') return 'border border-gray-950 bg-gray-100 text-gray-950';
	if (grade === 'D') return 'border border-dashed border-gray-950 bg-gray-100 text-gray-950';
	return 'border border-dashed border-gray-950 bg-gray-100 text-gray-400';
}

/** Letter-grade chip on a crayon swatch. */
function ContrastGradeBadge({ grade }: { grade: ContrastGrade }) {
	return (
		<span
			className={cx(
				'ContrastGradeBadge pointer-events-none flex size-4 items-center justify-center rounded-sm text-[0.625rem] leading-none font-black',
				gradeBadgeChrome(grade),
			)}
			data-contrast-grade={grade}
			aria-hidden='true'
		>
			{grade}
		</span>
	);
}

export default ContrastGradeBadge;
