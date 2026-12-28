/**
 * Decode emoji codes in Historylanes block settings as the editor parses them,
 * before it validates the blocks. See decode.mjs.
 */
import { addFilter } from '@wordpress/hooks';
import { decodeEmoji } from './decode.mjs';

addFilter('blocks.getBlockAttributes', 'historylanes/decode-emoji', (attributes, blockType) =>
	blockType.name.startsWith('historylanes/') ? decodeEmoji(attributes) : attributes
);
