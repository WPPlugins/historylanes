import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, InnerBlocks } from '@wordpress/block-editor';
import { PanelBody, SelectControl, RangeControl, ExternalLink } from '@wordpress/components';
import { ColorPalette } from '@wordpress/components';
import { SETTINGS, ORIENTATIONS, HOVER_EFFECTS } from '../settings';
import { timelineClasses } from './save';
import { hasLanes } from '../lanes/graph.mjs';
import LanesPanel from '../lanes/LanesPanel';
import './editor.scss';

const ALLOWED_BLOCKS = ['historylanes/timeline-item'];

const TEMPLATE = [
	['historylanes/timeline-item', {}],
	['historylanes/timeline-item', {}],
];

/* translators: %s: the default value from Settings → Historylanes, e.g. "Vertical" */
const defaultLabel = (label) => sprintf(__('Default (%s)', 'historylanes'), label);

const toOptions = (choices, defaultValue) => [
	{ label: defaultLabel(choices[defaultValue] || defaultValue), value: '' },
	...Object.entries(choices).map(([value, label]) => ({ label, value })),
];

export default function Edit({ attributes, setAttributes, clientId }) {
	const { orientation, hoverEffect, lineColor, backgroundColor, itemSpacing, lanes, showLaneLabels } = attributes;
	const branching = hasLanes(lanes);

	// Preview un-set settings with the global defaults, as PHP does on the frontend.
	const blockProps = useBlockProps({
		className: timelineClasses({
			orientation: orientation || SETTINGS.orientation,
			hoverEffect: hoverEffect || SETTINGS.hoverEffect,
			lanes,
		}),
		style: {
			'--historylanes-line-color': lineColor,
			'--historylanes-background-color': backgroundColor,
			'--historylanes-item-spacing': `${itemSpacing}px`,
			'--historylanes-lane-count': branching ? lanes.length : undefined,
		},
	});

	return (
		<>
			<InspectorControls>
				<PanelBody title={__('Timeline Settings', 'historylanes')} initialOpen={true}>
					{branching ? (
						<p className="historylanes-lanes-note">
							{__('Orientation: timelines with lanes use the vertical branching layout.', 'historylanes')}
						</p>
					) : (
						<SelectControl
							label={__('Orientation', 'historylanes')}
							value={orientation || ''}
							options={toOptions(ORIENTATIONS, SETTINGS.orientation)}
							onChange={(value) => setAttributes({ orientation: value || undefined })}
						/>
					)}

					<SelectControl
						label={__('Card Hover Effect', 'historylanes')}
						value={hoverEffect || ''}
						options={toOptions(HOVER_EFFECTS, SETTINGS.hoverEffect)}
						onChange={(value) => setAttributes({ hoverEffect: value || undefined })}
					/>

					<RangeControl
						label={__('Item Spacing (px)', 'historylanes')}
						value={itemSpacing}
						onChange={(value) => setAttributes({ itemSpacing: value })}
						min={10}
						max={100}
						step={5}
					/>
				</PanelBody>

				<LanesPanel
					clientId={clientId}
					lanes={lanes}
					showLaneLabels={showLaneLabels}
					setAttributes={setAttributes}
				/>

				<PanelBody title={__('Colors', 'historylanes')} initialOpen={false}>
					<p><strong>{__('Line Color', 'historylanes')}</strong></p>
					<ColorPalette
						value={lineColor}
						onChange={(value) => setAttributes({ lineColor: value || undefined })}
					/>

					<p style={{ marginTop: '20px' }}><strong>{__('Background Color', 'historylanes')}</strong></p>
					<ColorPalette
						value={backgroundColor}
						onChange={(value) => setAttributes({ backgroundColor: value })}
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
				<InnerBlocks
					allowedBlocks={ALLOWED_BLOCKS}
					template={TEMPLATE}
					renderAppender={InnerBlocks.ButtonBlockAppender}
				/>
			</div>
		</>
	);
}
