import { useBlockProps } from '@wordpress/block-editor';
import { HistorylanesIcon } from '../icons';

/**
 * v1 (before global settings): icon colours always saved, with defaults of
 * #ffffff and #3858e9. Migration drops those defaults so the item follows
 * Settings → Historylanes. Colours picked by hand are kept.
 */
const OLD_DEFAULTS = { iconColor: '#ffffff', iconBackgroundColor: '#3858e9' };

const v1 = {
	attributes: {
		title: { type: 'string', default: '' },
		date: { type: 'string', default: '' },
		description: { type: 'string', default: '' },
		imageUrl: { type: 'string', default: '' },
		imageAlt: { type: 'string', default: '' },
		imageId: { type: 'number' },
		linkUrl: { type: 'string', default: '' },
		linkText: { type: 'string', default: '' },
		icon: { type: 'string', default: 'map-marker' },
		customEmoji: { type: 'string', default: '' },
		iconColor: { type: 'string', default: OLD_DEFAULTS.iconColor },
		iconBackgroundColor: { type: 'string', default: OLD_DEFAULTS.iconBackgroundColor },
		cardBackgroundColor: { type: 'string' },
	},
	supports: {
		html: false,
		reusable: false,
	},
	migrate(attributes) {
		const migrated = { ...attributes };
		Object.entries(OLD_DEFAULTS).forEach(([key, value]) => {
			if (!migrated[key] || migrated[key].toLowerCase() === value) {
				delete migrated[key];
			}
		});
		return migrated;
	},
	save({ attributes }) {
		const {
			title,
			date,
			description,
			imageUrl,
			imageAlt,
			linkUrl,
			linkText,
			icon,
			customEmoji,
			iconColor,
			iconBackgroundColor,
			cardBackgroundColor,
		} = attributes;

		const blockProps = useBlockProps.save({
			style: {
				'--historylanes-item-card-bg-color': cardBackgroundColor,
				'--historylanes-item-icon-color': iconColor,
				'--historylanes-item-icon-bg-color': iconBackgroundColor,
			},
		});

		return (
			<div {...blockProps}>
				<div className="historylanes-item-icon">
					{customEmoji ? (
						<span className="historylanes-item-emoji">{customEmoji}</span>
					) : (
						<HistorylanesIcon name={icon} />
					)}
				</div>
				<div className="historylanes-item-card">
					{date && <div className="historylanes-item-date">{date}</div>}
					{title && <h3 className="historylanes-item-title">{title}</h3>}
					{imageUrl && (
						<div className="historylanes-item-image">
							<img src={imageUrl} alt={imageAlt || ''} />
						</div>
					)}
					{description && <div className="historylanes-item-description">{description}</div>}
					{linkUrl && linkText && (
						<div className="historylanes-item-link">
							<a href={linkUrl} target="_blank" rel="noopener noreferrer">
								{linkText}
							</a>
						</div>
					)}
				</div>
			</div>
		);
	},
};

export default [v1];
