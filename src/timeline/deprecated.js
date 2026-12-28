import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';

/**
 * v1 (before global settings): orientation and line colour always saved,
 * with defaults of "vertical" and #3858e9.
 *
 * Migration keeps the orientation as saved, so no existing timeline changes
 * layout, but drops the default line colour so it follows Settings → Historylanes.
 */
const v1 = {
	attributes: {
		orientation: { type: 'string', default: 'vertical' },
		lineColor: { type: 'string', default: '#3858e9' },
		backgroundColor: { type: 'string' },
		itemSpacing: { type: 'number', default: 40 },
	},
	supports: {
		align: ['wide', 'full'],
		html: false,
		spacing: { margin: true, padding: true },
	},
	migrate(attributes) {
		const { lineColor, ...rest } = attributes;
		return lineColor && lineColor.toLowerCase() !== '#3858e9' ? { ...rest, lineColor } : rest;
	},
	save({ attributes }) {
		const { orientation, lineColor, backgroundColor, itemSpacing } = attributes;

		const blockProps = useBlockProps.save({
			className: `historylanes-orientation-${orientation}`,
			style: {
				'--historylanes-line-color': lineColor,
				'--historylanes-background-color': backgroundColor,
				'--historylanes-item-spacing': `${itemSpacing}px`,
			},
		});

		return (
			<div {...blockProps}>
				<InnerBlocks.Content />
			</div>
		);
	},
};

export default [v1];
