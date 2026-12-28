import { registerBlockType } from '@wordpress/blocks';
import '../emoji';
import './style.scss';
import Edit from './edit';
import save from './save';
import deprecated from './deprecated';
import metadata from './block.json';

registerBlockType(metadata, {
	edit: Edit,
	save,
	deprecated,
});
