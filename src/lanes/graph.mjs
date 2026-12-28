/**
 * Historylanes lanes: the graph.
 *
 * Pure function, no WordPress imports. includes/lanes.php has a line-by-line
 * PHP port; tests/lanes-fixtures.json is run against both, so keep them in step.
 *
 * Model: every item is a row, in editor order. Lane i is drawn in column i.
 * A lane's line runs from its first marker to its last one. A lane that
 * "branches from" P starts with a curve out of P; a lane that "merges into" T
 * carries on to T's next item, or to a later T item that lists the lane in its
 * mergeIn, and ends with a curve into it. Curves are drawn
 * in the row before the fork or merge, from that row's marker height to the
 * next row's marker.
 *
 * @param {Array<{id: string, from?: string, into?: string}>} lanes
 * @param {Array<string|{lane?: string, mergeIn?: string[]}>} items Each item's
 *   lane id (or an object with its lane and the lanes that merge in at it), in order.
 * @return {{rows: Array, warnings: Array}}
 *   rows[r] = {
 *     lane:     column of the item,
 *     segments: [[lane, from, to]], from 'top'|'marker', to 'marker'|'bottom',
 *     curves:   [[fromLane, toLane, colorLane]], from this row's marker height to the next row's marker,
 *     forkFrom: lane this item's lane branches from here, or null,
 *     mergesIn: lanes that merge into this item,
 *   }
 *   warnings = [['fork'|'merge', lane, otherLane]] for links that can't be drawn.
 */
export function computeGraph(lanes, items) {
	const index = {};
	lanes.forEach((lane, i) => {
		index[lane.id] = i;
	});

	const norm = items.map((item) => (item && typeof item === 'object' ? item : { lane: item }));
	const laneOf = norm.map(({ lane: id }) => (id && index[id] !== undefined ? index[id] : 0));
	const mergeIn = norm.map(({ mergeIn: ids }) => (Array.isArray(ids) ? ids : []));
	const link = (id, self) => (id && index[id] !== undefined && index[id] !== self ? index[id] : null);

	const first = lanes.map(() => -1);
	const last = lanes.map(() => -1);
	laneOf.forEach((l, r) => {
		if (first[l] === -1) {
			first[l] = r;
		}
		last[l] = r;
	});

	const rows = laneOf.map((l) => ({ lane: l, segments: [], curves: [], forkFrom: null, mergesIn: [] }));
	const warnings = [];

	// Ends first: forks need to know how far the parent lane reaches.
	const end = lanes.map((lane, l) => last[l]);
	const mergeTo = lanes.map(() => null);
	lanes.forEach((lane, l) => {
		const t = link(lane.into, l);
		if (first[l] === -1 || t === null) {
			return;
		}
		// The first later item of T that asks for this lane, else T's next item.
		let row = -1;
		let next = -1;
		for (let r = last[l] + 1; r < laneOf.length; r++) {
			if (laneOf[r] !== t) {
				continue;
			}
			if (next === -1) {
				next = r;
			}
			if (mergeIn[r].includes(lane.id)) {
				row = r;
				break;
			}
		}
		if (row === -1) {
			row = next;
		}
		if (row === -1) {
			warnings.push(['merge', l, t]);
			return;
		}
		end[l] = row;
		mergeTo[l] = t;
	});

	lanes.forEach((lane, l) => {
		if (first[l] === -1) {
			return;
		}
		const s = first[l];

		const p = link(lane.from, l);
		if (p !== null) {
			if (first[p] !== -1 && first[p] < s && end[p] >= s) {
				rows[s - 1].curves.push([p, l, l]);
				rows[s].forkFrom = p;
			} else {
				warnings.push(['fork', l, p]);
			}
		}

		// The line runs between these two markers.
		const lineEnd = mergeTo[l] === null ? end[l] : end[l] - 1;
		for (let r = s; r <= lineEnd; r++) {
			const from = r === s ? 'marker' : 'top';
			const to = r === lineEnd ? 'marker' : 'bottom';
			if (!(from === 'marker' && to === 'marker')) {
				rows[r].segments.push([l, from, to]);
			}
		}

		if (mergeTo[l] !== null) {
			rows[end[l] - 1].curves.push([l, mergeTo[l], l]);
			rows[end[l]].mergesIn.push(l);
		}
	});

	return { rows, warnings };
}

/** Colours for lanes without their own, after the first lane (which uses the line colour). */
export const LANE_PALETTE = ['#38a169', '#ed8936', '#805ad5'];

export const MAX_LANES = 4;

/**
 * CSS colour of lane i.
 *
 * @param {Array<{color?: string}>} lanes
 * @param {number} i
 * @return {string}
 */
export function laneColor(lanes, i) {
	const color = lanes[i] && lanes[i].color;
	if (color && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(color)) {
		return color;
	}
	return i === 0
		? 'var(--historylanes-line-color, var(--historylanes-default-line-color, #3858e9))'
		: LANE_PALETTE[(i - 1) % LANE_PALETTE.length];
}

/** True when a timeline uses the branching layout. */
export function hasLanes(lanes) {
	return Array.isArray(lanes) && lanes.length >= 2;
}
