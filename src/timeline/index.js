import { registerBlockType } from '@wordpress/blocks';
import './style.scss';
import '../lanes/style.scss';
import '../emoji';
import Edit from './edit';
import save from './save';
import deprecated from './deprecated';
import metadata from './block.json';

registerBlockType(metadata, {
	edit: Edit,
	save,
	deprecated,
});
