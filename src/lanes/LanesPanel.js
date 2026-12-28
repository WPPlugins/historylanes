/**
 * Timeline sidebar: the Lanes panel.
 */
import { __, sprintf } from '@wordpress/i18n';
import { useMemo } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import {
	PanelBody,
	Button,
	TextControl,
	SelectControl,
	ToggleControl,
	Dropdown,
	ColorPalette,
	Notice,
} from '@wordpress/components';
import { computeGraph, laneColor, hasLanes, MAX_LANES } from './graph.mjs';
import { laneLabel } from './Rail';

function newId(lanes) {
	let id;
	do {
		id = Math.random().toString(36).slice(2, 7);
	} while (lanes.some((lane) => lane.id === id));
	return id;
}

export default function LanesPanel({ clientId, lanes, showLaneLabels, setAttributes }) {
	const list = Array.isArray(lanes) ? lanes : [];
	const branching = hasLanes(list);

	const blocks = useSelect((select) => select(blockEditorStore).getBlocks(clientId), [clientId]);
	const { updateBlockAttributes } = useDispatch(blockEditorStore);

	const items = useMemo(
		() => blocks.map((b) => ({ lane: b.attributes.lane || '', mergeIn: b.attributes.mergeIn || [] })),
		[blocks]
	);
	const warnings = useMemo(() => (branching ? computeGraph(list, items).warnings : []), [branching, list, items]);

	const setLanes = (next) => setAttributes({ lanes: next });
	const update = (i, changes) => setLanes(list.map((lane, j) => (j === i ? { ...lane, ...changes } : lane)));
	const move = (i, by) => {
		const next = [...list];
		[next[i], next[i + by]] = [next[i + by], next[i]];
		setLanes(next);
	};

	const addLanes = () => {
		const main = { id: newId(list), label: __('Main', 'historylanes') };
		const branch = { id: newId([main]), label: __('Branch', 'historylanes'), from: main.id, into: main.id };
		setLanes([main, branch]);
	};

	const addLane = () => {
		/* translators: %d: lane number */
		setLanes([...list, { id: newId(list), label: sprintf(__('Lane %d', 'historylanes'), list.length + 1) }]);
	};

	const removeAll = () => {
		// eslint-disable-next-line no-alert
		if (!window.confirm(__('Remove all lanes? The timeline goes back to a single line. Your items are kept.', 'historylanes'))) {
			return;
		}
		updateBlockAttributes(blocks.map((b) => b.clientId), { lane: undefined, mergeIn: undefined });
		setAttributes({ lanes: undefined });
	};

	const removeLane = (i) => {
		if (list.length <= 2) {
			removeAll();
			return;
		}
		const gone = list[i];
		const rest = list.filter((_, j) => j !== i);
		const used = blocks.filter((b) => (b.attributes.lane || list[0].id) === gone.id);
		if (used.length) {
			const message = sprintf(
				/* translators: 1: lane being removed, 2: lane its items move to */
				__('Remove “%1$s”? Its items move to “%2$s”.', 'historylanes'),
				laneLabel(list, i),
				laneLabel(rest, 0)
			);
			// eslint-disable-next-line no-alert
			if (!window.confirm(message)) {
				return;
			}
			updateBlockAttributes(used.map((b) => b.clientId), { lane: undefined });
		}
		blocks
			.filter((b) => (b.attributes.mergeIn || []).includes(gone.id))
			.forEach((b) => updateBlockAttributes(b.clientId, { mergeIn: b.attributes.mergeIn.filter((id) => id !== gone.id) }));
		setLanes(
			rest.map((lane) => ({
				...lane,
				from: lane.from === gone.id ? undefined : lane.from,
				into: lane.into === gone.id ? undefined : lane.into,
			}))
		);
	};

	const linkOptions = (i) => [
		{ label: __('None', 'historylanes'), value: '' },
		...list.filter((_, j) => j !== i).map((lane) => ({ label: laneLabel(list, list.indexOf(lane)), value: lane.id })),
	];

	const warningText = ([type, lane, other]) =>
		type === 'fork'
			? sprintf(
					/* translators: 1: lane name, 2: the lane it should branch from */
					__('%1$s branches from %2$s, but %2$s’s line isn’t running at %1$s’s first item. %1$s starts on its own.', 'historylanes'),
					laneLabel(list, lane),
					laneLabel(list, other)
			  )
			: sprintf(
					/* translators: 1: lane name, 2: the lane it should merge into */
					__('%1$s merges into %2$s, but %2$s has no items after %1$s’s last item. %1$s ends on its own.', 'historylanes'),
					laneLabel(list, lane),
					laneLabel(list, other)
			  );

	return (
		<PanelBody title={__('Lanes', 'historylanes')} initialOpen={branching}>
			{!branching && (
				<>
					<p>
						{__(
							'Split the line into lanes that branch off and merge back: a company and its offices, two people’s stories, parallel workstreams.',
							'historylanes'
						)}
					</p>
					<Button variant="secondary" onClick={addLanes}>
						{__('Add lanes', 'historylanes')}
					</Button>
				</>
			)}

			{branching && (
				<>
					<p className="historylanes-lanes-note">
						{__('Timelines with lanes use the vertical branching layout.', 'historylanes')}
					</p>

					{list.map((lane, i) => (
						<div className="historylanes-lane-settings" key={lane.id}>
							<div className="historylanes-lane-settings__head">
								<Dropdown
									popoverProps={{ placement: 'left-start' }}
									renderToggle={({ isOpen, onToggle }) => (
										<Button
											className="historylanes-lane-swatch"
											style={{ background: laneColor(list, i) }}
											onClick={onToggle}
											aria-expanded={isOpen}
											label={sprintf(
												/* translators: %s: lane name */
												__('Color of %s', 'historylanes'),
												laneLabel(list, i)
											)}
										/>
									)}
									renderContent={() => (
										<div className="historylanes-lane-color-popover">
											<ColorPalette
												value={lane.color}
												onChange={(color) => update(i, { color: color || undefined })}
											/>
										</div>
									)}
								/>
								<TextControl
									className="historylanes-lane-settings__name"
									label={__('Lane name', 'historylanes')}
									hideLabelFromVision
									value={lane.label || ''}
									onChange={(label) => update(i, { label })}
									__nextHasNoMarginBottom
								/>
								<Button size="small" icon="arrow-up-alt2" label={__('Move up', 'historylanes')} disabled={i === 0} onClick={() => move(i, -1)} />
								<Button size="small" icon="arrow-down-alt2" label={__('Move down', 'historylanes')} disabled={i === list.length - 1} onClick={() => move(i, 1)} />
								<Button size="small" icon="no-alt" label={__('Remove lane', 'historylanes')} onClick={() => removeLane(i)} />
							</div>
							<div className="historylanes-lane-settings__links">
								<SelectControl
									label={__('Branches from', 'historylanes')}
									value={lane.from || ''}
									options={linkOptions(i)}
									onChange={(from) => update(i, { from: from || undefined })}
									__nextHasNoMarginBottom
								/>
								<SelectControl
									label={__('Merges into', 'historylanes')}
									value={lane.into || ''}
									options={linkOptions(i)}
									onChange={(into) => update(i, { into: into || undefined })}
									__nextHasNoMarginBottom
								/>
							</div>
						</div>
					))}

					<div className="historylanes-lanes-actions">
						<Button variant="secondary" onClick={addLane} disabled={list.length >= MAX_LANES}>
							{__('Add lane', 'historylanes')}
						</Button>
						<span className="historylanes-lanes-count">
							{sprintf(
								/* translators: 1: number of lanes, 2: maximum */
								__('%1$d of %2$d', 'historylanes'),
								list.length,
								MAX_LANES
							)}
						</span>
					</div>

					{warnings.map((w) => (
						<Notice key={w.join('-')} status="warning" isDismissible={false} className="historylanes-lanes-warning">
							{warningText(w)}
						</Notice>
					))}

					<ToggleControl
						label={__('Show lane names on cards', 'historylanes')}
						help={__('Hidden names are still read out by screen readers.', 'historylanes')}
						checked={showLaneLabels !== false}
						onChange={(value) => setAttributes({ showLaneLabels: value })}
						__nextHasNoMarginBottom
					/>

					<p className="historylanes-lanes-help">
						{__(
							'Pick each item’s lane in its own settings. Items are rows in time order. A lane merges at the next item of the lane it merges into, unless a later item says “merges in here”.',
							'historylanes'
						)}
					</p>

					<Button variant="link" isDestructive onClick={removeAll}>
						{__('Remove lanes', 'historylanes')}
					</Button>
				</>
			)}
		</PanelBody>
	);
}
