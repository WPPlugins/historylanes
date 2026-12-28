import { __, sprintf } from '@wordpress/i18n';
import { useMemo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	TextareaControl,
	Button,
	BaseControl,
	ExternalLink,
	SelectControl,
	CheckboxControl,
} from '@wordpress/components';
import { ColorPalette } from '@wordpress/components';
import { ICONS, HistorylanesIcon } from '../icons';
import { safeLinkUrl } from './link.mjs';
import { SETTINGS } from '../settings';
import { computeGraph, hasLanes, laneColor } from '../lanes/graph.mjs';
import { Rail, LaneLabel, laneLabel } from '../lanes/Rail';
import './editor.scss';

/**
 * This item's row in its timeline's lanes graph, or null when the timeline has no lanes.
 */
function useLaneRow(clientId, lanes) {
	const branching = hasLanes(lanes);
	// A string, so the component only re-renders when the lanes layout changes.
	const key = useSelect(
		(select) => {
			if (!branching) {
				return '';
			}
			const { getBlockRootClientId, getBlockOrder, getBlockAttributes } = select(blockEditorStore);
			const order = getBlockOrder(getBlockRootClientId(clientId));
			return JSON.stringify({
				index: order.indexOf(clientId),
				items: order.map((id) => {
					const a = getBlockAttributes(id) || {};
					return { lane: a.lane || '', mergeIn: a.mergeIn || [] };
				}),
			});
		},
		[clientId, branching]
	);

	return useMemo(() => {
		if (!key) {
			return null;
		}
		const { index, items } = JSON.parse(key);
		const { rows } = computeGraph(lanes, items);
		return rows[index] ? { row: rows[index], index, items } : null;
	}, [key, lanes]);
}

export default function Edit({ attributes, setAttributes, clientId, context }) {
	const {
		title,
		date,
		description,
		imageUrl,
		imageAlt,
		imageId,
		linkUrl,
		linkText,
		icon,
		customEmoji,
		iconColor,
		iconBackgroundColor,
		cardBackgroundColor,
		lane,
		mergeIn,
	} = attributes;

	const lanes = context['historylanes/lanes'];
	const showLaneLabels = context['historylanes/showLaneLabels'] !== false;
	const laneRow = useLaneRow(clientId, lanes);

	const blockProps = useBlockProps({
		style: {
			'--historylanes-item-card-bg-color': cardBackgroundColor,
			'--historylanes-item-icon-color': iconColor,
			'--historylanes-item-icon-bg-color': iconBackgroundColor,
			...(laneRow && {
				'--historylanes-lane': laneRow.row.lane,
				'--historylanes-lane-color': laneColor(lanes, laneRow.row.lane),
			}),
		},
	});

	// Lanes that merge into this item's lane and have ended before it: they can merge in here.
	const mergeCandidates = laneRow
		? lanes.filter((other, i) => {
				if (i === laneRow.row.lane || other.into !== lanes[laneRow.row.lane].id) {
					return false;
				}
				const rows = laneRow.items
					.map((item, r) => ((item.lane && lanes.some((l) => l.id === item.lane) ? item.lane : lanes[0].id) === other.id ? r : -1))
					.filter((r) => r !== -1);
				return rows.length > 0 && rows[rows.length - 1] < laneRow.index;
		  })
		: [];

	const onSelectImage = (media) => {
		setAttributes({
			imageUrl: media.url,
			imageAlt: media.alt,
			imageId: media.id,
		});
	};

	const onRemoveImage = () => {
		setAttributes({
			imageUrl: '',
			imageAlt: '',
			imageId: undefined,
		});
	};

	return (
		<>
			<InspectorControls>
				{laneRow && (
					<PanelBody title={__('Lane', 'historylanes')} initialOpen={true}>
						<SelectControl
							label={__('Lane', 'historylanes')}
							value={lanes[laneRow.row.lane].id}
							options={lanes.map((l, i) => ({ label: laneLabel(lanes, i), value: l.id }))}
							onChange={(value) => setAttributes({ lane: value === lanes[0].id ? undefined : value })}
							__nextHasNoMarginBottom
						/>
						{mergeCandidates.length > 0 && (
							<div className="historylanes-merge-here">
								{mergeCandidates.map((other) => (
									<CheckboxControl
										key={other.id}
										label={sprintf(
											/* translators: %s: lane name */
											__('%s merges in here', 'historylanes'),
											laneLabel(lanes, lanes.indexOf(other))
										)}
										checked={(mergeIn || []).includes(other.id)}
										onChange={(checked) => {
											const next = (mergeIn || []).filter((id) => id !== other.id);
											if (checked) {
												next.push(other.id);
											}
											setAttributes({ mergeIn: next.length ? next : undefined });
										}}
										__nextHasNoMarginBottom
									/>
								))}
								<p className="historylanes-defaults-hint">
									{__('Without this, a lane merges at the next item of the lane it merges into.', 'historylanes')}
								</p>
							</div>
						)}
					</PanelBody>
				)}

				<PanelBody title={__('Timeline Item Content', 'historylanes')} initialOpen={true}>
					<TextControl
						label={__('Title', 'historylanes')}
						value={title}
						onChange={(value) => setAttributes({ title: value })}
						placeholder={__('Enter title...', 'historylanes')}
					/>

					<TextControl
						label={__('Date', 'historylanes')}
						value={date}
						onChange={(value) => setAttributes({ date: value })}
						placeholder={__('Enter date...', 'historylanes')}
						help={__('e.g., January 2024', 'historylanes')}
					/>

					<TextareaControl
						label={__('Description', 'historylanes')}
						value={description}
						onChange={(value) => setAttributes({ description: value })}
						placeholder={__('Enter description...', 'historylanes')}
						rows={4}
					/>
				</PanelBody>

				<PanelBody title={__('Image', 'historylanes')} initialOpen={false}>
					<MediaUploadCheck>
						<MediaUpload
							onSelect={onSelectImage}
							allowedTypes={['image']}
							value={imageId}
							render={({ open }) => (
								<div>
									{!imageUrl && (
										<Button onClick={open} variant="secondary">
											{__('Select Image', 'historylanes')}
										</Button>
									)}
									{imageUrl && (
										<>
											<img
												src={imageUrl}
												alt={imageAlt || ''}
												style={{ width: '100%', marginBottom: '10px' }}
											/>
											<Button onClick={open} variant="secondary" style={{ marginRight: '10px' }}>
												{__('Replace Image', 'historylanes')}
											</Button>
											<Button onClick={onRemoveImage} variant="link" isDestructive>
												{__('Remove Image', 'historylanes')}
											</Button>
										</>
									)}
								</div>
							)}
						/>
					</MediaUploadCheck>
				</PanelBody>

				<PanelBody title={__('Link', 'historylanes')} initialOpen={false}>
					<TextControl
						label={__('Link URL', 'historylanes')}
						value={linkUrl}
						onChange={(value) => setAttributes({ linkUrl: value })}
						placeholder={__('https://...', 'historylanes')}
						type="url"
						help={
							linkUrl && !safeLinkUrl(linkUrl)
								? __('This link is not shown: use an http, https, mailto or tel link.', 'historylanes')
								: undefined
						}
					/>

					<TextControl
						label={__('Link Text', 'historylanes')}
						value={linkText}
						onChange={(value) => setAttributes({ linkText: value })}
						placeholder={__('Read more', 'historylanes')}
					/>
				</PanelBody>

				<PanelBody title={__('Icon', 'historylanes')} initialOpen={false}>
					<BaseControl
						id="historylanes-icon-picker"
						label={__('Icon', 'historylanes')}
						help={__('Pick an icon, or enter an emoji below to use instead.', 'historylanes')}
					>
						<div className="historylanes-icon-picker" role="listbox" aria-label={__('Icon', 'historylanes')}>
							{Object.entries(ICONS).map(([name, { label }]) => (
								<Button
									key={name}
									className="historylanes-icon-picker__option"
									isPressed={icon === name}
									onClick={() => setAttributes({ icon: name })}
									label={label}
									showTooltip
									role="option"
									aria-selected={icon === name}
								>
									<HistorylanesIcon name={name} />
								</Button>
							))}
						</div>
					</BaseControl>

					<TextControl
						label={__('Custom Emoji', 'historylanes')}
						value={customEmoji}
						onChange={(value) => setAttributes({ customEmoji: value })}
						placeholder={__('e.g., 🚀 🎉 ⭐ 💡', 'historylanes')}
						help={__('Enter any emoji to override the selected icon', 'historylanes')}
					/>

					<p><strong>{__('Icon Color', 'historylanes')}</strong></p>
					<ColorPalette
						value={iconColor}
						onChange={(value) => setAttributes({ iconColor: value || undefined })}
					/>

					<p style={{ marginTop: '20px' }}><strong>{__('Icon Background Color', 'historylanes')}</strong></p>
					<ColorPalette
						value={iconBackgroundColor}
						onChange={(value) => setAttributes({ iconBackgroundColor: value || undefined })}
					/>
				</PanelBody>

				<PanelBody title={__('Card Colors', 'historylanes')} initialOpen={false}>
					<p><strong>{__('Card Background Color', 'historylanes')}</strong></p>
					<ColorPalette
						value={cardBackgroundColor}
						onChange={(value) => setAttributes({ cardBackgroundColor: value })}
					/>

					<p className="historylanes-defaults-hint">
						{__('Clear a color to use the site-wide default.', 'historylanes')}{' '}
						{SETTINGS.settingsUrl && (
							<ExternalLink href={SETTINGS.settingsUrl}>
								{__('Settings → Historylanes', 'historylanes')}
							</ExternalLink>
						)}
					</p>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				{laneRow && <Rail row={laneRow.row} lanes={lanes} />}
				<div className="historylanes-item-icon">
					{customEmoji ? (
						<span className="historylanes-item-emoji">{customEmoji}</span>
					) : (
						<HistorylanesIcon name={icon} />
					)}
				</div>
				<div className="historylanes-item-card">
					{laneRow && <LaneLabel row={laneRow.row} lanes={lanes} show={showLaneLabels} />}
					{date && <div className="historylanes-item-date">{date}</div>}
					{title && <h3 className="historylanes-item-title">{title}</h3>}
					{imageUrl && (
						<div className="historylanes-item-image">
							<img src={imageUrl} alt={imageAlt || ''} />
						</div>
					)}
					{description && <div className="historylanes-item-description">{description}</div>}
					{safeLinkUrl(linkUrl) && linkText && (
						<div className="historylanes-item-link">
							<a href={safeLinkUrl(linkUrl)} target="_blank" rel="noopener noreferrer">
								{linkText}
							</a>
						</div>
					)}
				</div>
			</div>
		</>
	);
}
