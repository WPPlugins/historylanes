/**
 * On a utf8mb3 database, WordPress saves emoji as codes such as &#x1f680;
 * (wp_encode_emoji() over the whole post content). That includes block settings,
 * which the editor reads back as the literal code. Turn them into emoji again.
 *
 * Only codes from U+2000 up are decoded, the range WordPress writes for emoji,
 * so this can never produce <, >, &, or a quote.
 *
 * @param {*} value A block attribute: string, array, object or anything else.
 * @return {*} The value with emoji codes decoded in every string.
 */
export function decodeEmoji(value) {
	if (typeof value === 'string') {
		return value.replace(/&#x([0-9a-f]{4,6});/g, (code, hex) => {
			const point = parseInt(hex, 16);
			return point >= 0x2000 && point <= 0x10ffff ? String.fromCodePoint(point) : code;
		});
	}
	if (Array.isArray(value)) {
		return value.map(decodeEmoji);
	}
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, decodeEmoji(entry)]));
	}
	return value;
}
