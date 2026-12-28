import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import { hasLanes } from '../lanes/graph.mjs';

/**
 * Classes for the settings a timeline sets itself. Settings left empty get
 * no class here: PHP adds the global default when the block renders.
 */
export function timelineClasses({ orientation, hoverEffect, lanes }) {
	const branching = hasLanes(lanes);
	return [
		branching && 'historylanes-has-lanes',
		!branching && orientation && `historylanes-orientation-${orientation}`,
		hoverEffect && `historylanes-hover-${hoverEffect}`,
	]
		.filter(Boolean)
		.join(' ');
}

export default function save({ attributes }) {
	const { lineColor, backgroundColor, itemSpacing, lanes } = attributes;

	const blockProps = useBlockProps.save({
		className: timelineClasses(attributes) || undefined,
		style: {
			'--historylanes-line-color': lineColor,
			'--historylanes-background-color': backgroundColor,
			'--historylanes-item-spacing': `${itemSpacing}px`,
			'--historylanes-lane-count': hasLanes(lanes) ? lanes.length : undefined,
		},
	});

	return (
		<div {...blockProps}>
			<InnerBlocks.Content />
		</div>
	);
}
