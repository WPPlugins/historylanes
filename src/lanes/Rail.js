/**
 * Editor preview of a lane row: the rail and the lane label.
 * Mirrors historylanes_lanes_rail_html() and historylanes_lanes_label_html() in includes/lanes.php.
 */
import { __, sprintf } from '@wordpress/i18n';
import { laneColor } from './graph.mjs';

/** Display name of lane i. */
export function laneLabel(lanes, i) {
	const lane = lanes[i];
	if (lane && lane.label && lane.label.trim()) {
		return lane.label;
	}
	/* translators: %d: lane number */
	return sprintf(__('Lane %d', 'historylanes'), i + 1);
}

export function Rail({ row, lanes }) {
	return (
		<div className="historylanes-rail" aria-hidden="true">
			{row.segments.map(([lane, from, to]) => (
				<span
					key={`l${lane}`}
					className={`historylanes-rail__line is-from-${from} is-to-${to}`}
					style={{ '--historylanes-lane': lane, '--historylanes-lane-color': laneColor(lanes, lane) }}
				/>
			))}
			{row.curves.map(([from, to, color]) => (
				<svg
					key={`c${from}-${to}`}
					className="historylanes-rail__curve"
					style={{
						'--historylanes-curve-start': Math.min(from, to),
						'--historylanes-curve-span': Math.abs(to - from),
						'--historylanes-lane-color': laneColor(lanes, color),
					}}
					viewBox="0 0 100 100"
					preserveAspectRatio="none"
					focusable="false"
				>
					<path d={to > from ? 'M0 0C0 50 100 50 100 100' : 'M100 0C100 50 0 50 0 100'} />
				</svg>
			))}
		</div>
	);
}

export function LaneLabel({ row, lanes, show }) {
	const name = laneLabel(lanes, row.lane);
	const notes = [];
	if (row.forkFrom !== null) {
		/* translators: 1: lane name, 2: the lane it branches from */
		notes.push(sprintf(__('%1$s branches from %2$s here.', 'historylanes'), name, laneLabel(lanes, row.forkFrom)));
	}
	row.mergesIn.forEach((merging) => {
		/* translators: 1: lane name, 2: the lane it merges into */
		notes.push(sprintf(__('%1$s merges into %2$s here.', 'historylanes'), laneLabel(lanes, merging), name));
	});

	return (
		<span
			className={`historylanes-item-lane${show ? '' : ' historylanes-sr-only'}`}
			style={{ '--historylanes-lane-color': laneColor(lanes, row.lane) }}
		>
			{name}
			{notes.length > 0 && <span className="historylanes-sr-only"> {notes.join(' ')}</span>}
		</span>
	);
}
