import { memo, useMemo } from 'react';

import {
	CRAYOLA_TRAYS,
	isBrandAccentId,
	ratePaletteIfRolePicked,
	type AccentColorId,
	type ColorRole,
	type CrayonId,
} from '../../lib/colors';

import CrayonSwatch, { type CrayonSwatchEmphasis } from './CrayonSwatch';

type CrayonTrayProps = {
	role: ColorRole;
	activeId: AccentColorId;
	partnerId: AccentColorId;
	partnerHex: string;
	roleLabel: string;
	partnerRoleLabel: string;
	onSelect: (id: CrayonId) => void;
};

function swatchEmphasis(
	crayonId: CrayonId,
	activeId: AccentColorId,
	partnerId: AccentColorId,
): CrayonSwatchEmphasis {
	if (activeId != null && !isBrandAccentId(activeId) && crayonId === activeId) return 'active';
	if (partnerId != null && !isBrandAccentId(partnerId) && crayonId === partnerId) return 'partner';
	return 'none';
}

/**
 * Four Crayola sleeves of 16. Grades memoize on role + partner hex, so changing
 * the active pick alone does not rescore all 64 crayons.
 */
const CrayonTray = memo(function CrayonTray({
	role,
	activeId,
	partnerId,
	partnerHex,
	roleLabel,
	partnerRoleLabel,
	onSelect,
}: CrayonTrayProps) {
	const ratings = useMemo(
		() =>
			new Map(
				CRAYOLA_TRAYS.flatMap((tray) =>
					tray.crayons.map(
						(crayon) => [crayon.id, ratePaletteIfRolePicked(crayon.hex, role, partnerHex)] as const,
					),
				),
			),
		[role, partnerHex],
	);

	return (
		<fieldset className='CrayonTray flex min-w-0 flex-col gap-3 border-0 p-0'>
			<legend className='sr-only'>
				{`Crayon Colors — each swatch shows the palette grade if chosen as ${roleLabel}. Current ${roleLabel} is emphasized; current ${partnerRoleLabel} is marked more lightly. Prefer A or B.`}
			</legend>
			{CRAYOLA_TRAYS.map((tray) => (
				<div
					key={tray.id}
					className='CrayonTraySleeve rounded-lg border border-gray-400 bg-gray-100 p-2 dark:border-gray-700 dark:bg-gray-900'
				>
					<div className='grid grid-cols-4 gap-1 sm:grid-cols-8'>
						{tray.crayons.map((crayon) => (
							<CrayonSwatch
								key={crayon.id}
								name={crayon.name}
								hex={crayon.hex}
								emphasis={swatchEmphasis(crayon.id, activeId, partnerId)}
								rating={ratings.get(crayon.id)!}
								roleLabel={roleLabel}
								partnerRoleLabel={partnerRoleLabel}
								onSelect={() => {
									if (crayon.id !== activeId) onSelect(crayon.id);
								}}
							/>
						))}
					</div>
				</div>
			))}
		</fieldset>
	);
});

export default CrayonTray;
