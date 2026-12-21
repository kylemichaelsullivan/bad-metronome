import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react';

import {
	applyColorPreferenceVars,
	parseAccentColorId,
	swapAccentColors,
	type AccentColorId,
} from '../lib/colors';

import { useTheme } from './Theme';

type ColorsContextType = {
	dominantColor: AccentColorId;
	secondaryColor: AccentColorId;
	setDominantColor: (next: AccentColorId) => void;
	setSecondaryColor: (next: AccentColorId) => void;
	setColors: (dominant: AccentColorId, secondary: AccentColorId) => void;
	swapColors: () => void;
};

const ColorsContext = createContext<ColorsContextType | undefined>(undefined);

const STORAGE_KEYS = {
	dominant: 'bad-metronome:dominantColor',
	secondary: 'bad-metronome:secondaryColor',
} as const;

function readStored(key: string): AccentColorId {
	try {
		return parseAccentColorId(localStorage.getItem(key));
	} catch {
		return null;
	}
}

function writeStored(key: string, value: AccentColorId) {
	try {
		if (value == null) localStorage.removeItem(key);
		else localStorage.setItem(key, value);
	} catch {
		// Storage unavailable (private mode, quota); prefs stay in memory.
	}
}

export const ColorsProvider = ({ children }: { children: ReactNode }) => {
	const { resolvedTheme } = useTheme();
	const [dominantColor, setDominantColor] = useState(() => readStored(STORAGE_KEYS.dominant));
	const [secondaryColor, setSecondaryColor] = useState(() => readStored(STORAGE_KEYS.secondary));

	useEffect(() => {
		applyColorPreferenceVars(dominantColor, secondaryColor, resolvedTheme);
	}, [dominantColor, secondaryColor, resolvedTheme]);

	useEffect(() => {
		writeStored(STORAGE_KEYS.dominant, dominantColor);
		writeStored(STORAGE_KEYS.secondary, secondaryColor);
	}, [dominantColor, secondaryColor]);

	const setColors = useCallback((dominant: AccentColorId, secondary: AccentColorId) => {
		setDominantColor(dominant);
		setSecondaryColor(secondary);
	}, []);

	const swapColors = useCallback(() => {
		const next = swapAccentColors(dominantColor, secondaryColor);
		setColors(next.dominantId, next.secondaryId);
	}, [dominantColor, secondaryColor, setColors]);

	const value = useMemo(
		() => ({
			dominantColor,
			secondaryColor,
			setDominantColor,
			setSecondaryColor,
			setColors,
			swapColors,
		}),
		[dominantColor, secondaryColor, setColors, swapColors],
	);

	return <ColorsContext.Provider value={value}>{children}</ColorsContext.Provider>;
};

export const useColors = (): ColorsContextType => {
	const context = useContext(ColorsContext);
	if (!context) {
		throw new Error('useColors must be used within a <ColorsProvider />');
	}
	return context;
};
