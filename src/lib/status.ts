import type { Monitor, NodeReport } from 'common';

type Status = Monitor['status'];

export const label: Record<Status, string> = {
	up: 'Operational',
	down: 'Down',
	maintenance: 'Maintenance',
	paused: 'Paused',
};

export const color: Record<Status, string> = {
	up: 'text-ok',
	down: 'text-bad',
	maintenance: 'text-info',
	paused: 'text-faint',
};

export const dot: Record<Status, string> = {
	up: 'bg-ok',
	down: 'bg-bad',
	maintenance: 'bg-info',
	paused: 'bg-idle',
};

export type DayTone = { name: string; bar: string; text: string; head: string };

export function dayTone(d?: NodeReport['days'][number]): DayTone {
	if (!d)
		return {
			name: 'No data',
			bar: 'bg-line-strong',
			text: 'text-faint',
			head: 'bg-raised',
		};
	if (d.uptime >= 100)
		return {
			name: 'No issues',
			bar: 'bg-ok',
			text: 'text-ok',
			head: 'bg-ok/10',
		};
	if (d.uptime >= 99)
		return {
			name: 'Partial outage',
			bar: 'bg-warn',
			text: 'text-warn',
			head: 'bg-warn/10',
		};
	return {
		name: 'Major outage',
		bar: 'bg-bad',
		text: 'text-bad',
		head: 'bg-bad/10',
	};
}
