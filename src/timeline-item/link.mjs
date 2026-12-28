/**
 * Link URLs a timeline item may output. Anything with another scheme
 * (javascript:, data:, vbscript:, ...) is dropped, so no link is rendered.
 */
const SAFE_PROTOCOLS = ['http', 'https', 'mailto', 'tel'];

/**
 * The URL unchanged when it is safe to put in href, else ''.
 * Relative, root-relative, protocol-relative and #anchor URLs are safe.
 *
 * @param {*} url Link URL attribute.
 * @return {string} The URL, or '' when it must not be linked.
 */
export function safeLinkUrl(url) {
	if (typeof url !== 'string') {
		return '';
	}
	// Browsers ignore control characters and spaces around and inside a scheme
	// ("java\tscript:"), so look at the URL without them.
	// eslint-disable-next-line no-control-regex
	const compact = url.replace(/[\u0000- \u007f]/g, '');
	const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
	if (!scheme) {
		return url;
	}
	return SAFE_PROTOCOLS.includes(scheme[1].toLowerCase()) ? url : '';
}
