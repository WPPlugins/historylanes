/**
 * Global defaults from Settings → Historylanes, printed by PHP as window.historylanesSettings.
 * Blocks that leave a setting empty use these in the editor preview; on the
 * frontend PHP applies the same defaults.
 */
import { __ } from '@wordpress/i18n';

export const SETTINGS = {
	orientation: 'vertical',
	hoverEffect: 'lift',
	settingsUrl: '',
	...(typeof window !== 'undefined' ? window.historylanesSettings : {}),
};

export const ORIENTATIONS = {
	vertical: __('Vertical', 'historylanes'),
	horizontal: __('Horizontal', 'historylanes'),
};

export const HOVER_EFFECTS = {
	none: __('None', 'historylanes'),
	lift: __('Lift', 'historylanes'),
	shadow: __('Shadow', 'historylanes'),
	grow: __('Grow', 'historylanes'),
	outline: __('Outline', 'historylanes'),
};
