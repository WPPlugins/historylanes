import { useBlockProps } from '@wordpress/block-editor';
import { HistorylanesIcon } from '../icons';
import { safeLinkUrl } from './link.mjs';

export default function save({ attributes }) {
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
				{safeLinkUrl(linkUrl) && linkText && (
					<div className="historylanes-item-link">
						<a href={safeLinkUrl(linkUrl)} target="_blank" rel="noopener noreferrer">
							{linkText}
						</a>
					</div>
				)}
			</div>
		</div>
	);
}
