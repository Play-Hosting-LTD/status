const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function ago(sec: number | null, now = Date.now()) {
	if (!sec) return 'n/a';

  const s = Math.round(sec - now / 1000);

	for (const [unit, size] of [
		['day', 86400],
		['hour', 3600],
		['minute', 60],
	] as const) {
		if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit);
	}

  return 'just now';
}

export function duration(sec: number) {
	const d = Math.floor(sec / 86400);
	return d ? plural(d, 'day') : plural(Math.floor(sec / 3600), 'hour');
}

export const percent = (v: number | null, digits = 2) =>
	v === null ? 'n/a' : `${v.toFixed(digits)}%`;

export function bits(bytesPerSec: number) {
	const b = bytesPerSec * 8;

  for (const [u, n] of [
		['Gbps', 1e9],
		['Mbps', 1e6],
		['kbps', 1e3],
	] as const) {
		if (b >= n) return `${(b / n).toFixed(b / n < 10 ? 1 : 0)} ${u}`;
  }

	return `${Math.round(b)} bps`;
}

export const gigabytes = (bytes: number) => `${(bytes / 1024 ** 3).toFixed(0)} GB`;

export const monitorKind = (type: string) =>
	type === 'heartbeat' ? 'Server agent' : type.charAt(0).toUpperCase() + type.slice(1);

export const titleCase = (key: string) =>
	key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
