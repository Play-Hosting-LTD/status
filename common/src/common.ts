export type MonitorStatus = 'up' | 'down' | 'maintenance' | 'paused';

export type Monitor = {
	id: string;
	name: string;
	category: string;
	status: MonitorStatus;
	uptime: number;
	type: string;
	hasAgent: boolean;
	lastCheck: number | null;
	lastChange: number | null;
};

export type ServerToClient = {
	type: 'status';
	payload: { monitors: Monitor[]; updatedAt: number; error?: string };
};

export type NodeReport = {
	days: { date: string; uptime: number; downtimes: number }[];
	responseTime: Record<string, number>;
	fetchedAt: number;
};

export const metricsRanges = { '3h': 3, '24h': 24, '7d': 168, '30d': 720 };
export type MetricsRange = keyof typeof metricsRanges;

export type NodeMetrics = {
	specs: {
		os: string;
		cpu: string;
		cores: number;
		ramBytes: number;
		uptimeSec: number;
	};
	points: {
		t: number;
		cpu: number;
		ram: number;
		disk: number;
		netIn: number;
		netOut: number;
	}[];
	fetchedAt: number;
};
