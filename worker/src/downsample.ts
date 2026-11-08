import type { NodeMetrics } from 'common';

export const MAX_POINTS = 180;

export type HetrixStat = {
	timestamp: number;
	cpu: number;
	ram: number;
	disk: number;
	net_in: number;
	net_out: number;
};

export function downsample(stats: HetrixStat[]): NodeMetrics['points'] {
	const sorted = [...stats].sort((a, b) => a.timestamp - b.timestamp);
	const size = Math.ceil(sorted.length / MAX_POINTS);
	const out: NodeMetrics['points'] = [];
	for (let i = 0; i < sorted.length; i += size) {
		const b = sorted.slice(i, i + size);
		const avg = (k: keyof HetrixStat) => b.reduce((a, s) => a + s[k], 0) / b.length;
		out.push({
			t: b[b.length - 1]!.timestamp,
			cpu: avg('cpu'),
			ram: avg('ram'),
			disk: avg('disk'),
			netIn: avg('net_in'),
			netOut: avg('net_out'),
		});
	}
	return out;
}
