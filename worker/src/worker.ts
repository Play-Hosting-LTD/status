import { DurableObject } from 'cloudflare:workers';
import { Hono } from 'hono';
import {
	type Monitor,
	type NodeMetrics,
	type NodeReport,
	type ServerToClient,
	type MetricsRange,
	metricsRanges,
} from 'common';
import { type HetrixStat, MAX_POINTS, downsample } from './downsample';

declare global {
	interface Env {
		HETRIX_API_KEY: string;
	}
}

const POLL_MS = 60_000;
const REPORT_MS = 5 * 60_000;

type HetrixMonitor = {
	id: string;
	name: string;
	uptime_status: string;
	monitor_status: string;
	uptime?: string;
	category: string;
	type: string;
	last_check: number | null;
	last_status_change: number | null;
	public_report: boolean;
	has_agent?: boolean;
};

const prefix = (name: string) => Number(/^(\d+)\s/.exec(name)?.[1] ?? Infinity);
const byPrefix = (a: HetrixMonitor, b: HetrixMonitor) =>
	prefix(a.name) - prefix(b.name) || a.name.localeCompare(b.name, undefined, { numeric: true });

function toMonitor(m: HetrixMonitor): Monitor {
	return {
		id: m.id,
		name: m.name.replace(/^\d+\s+/, ''),
		category: m.category,
		status: m.monitor_status.startsWith('maint')
			? 'maintenance'
			: m.monitor_status !== 'active'
				? 'paused'
				: m.uptime_status === 'up'
					? 'up'
					: 'down',
		uptime: Number(m.uptime ?? 0),
		type: m.type,
		hasAgent: !!m.has_agent,
		lastCheck: m.last_check,
		lastChange: m.last_status_change,
	};
}

export class SocketObject extends DurableObject<Env> {
	async hetrix<T>(path: string): Promise<T> {
		const res = await fetch(`https://api.hetrixtools.com/v3/${path}`, {
			headers: { Authorization: `Bearer ${this.env.HETRIX_API_KEY}` },
			signal: AbortSignal.timeout(15_000),
		});
		if (!res.ok) throw new Error(`HetrixTools HTTP ${res.status}`);
		return res.json();
	}

	async poll(): Promise<ServerToClient> {
		const prev = await this.ctx.storage.get<ServerToClient>('status');
		let msg: ServerToClient;
		try {
			const { monitors } = await this.hetrix<{ monitors: HetrixMonitor[] }>(
				'uptime-monitors?per_page=200',
			);
			msg = {
				type: 'status',
				payload: {
					monitors: monitors
						.filter((m) => m.public_report)
						.sort(byPrefix)
						.map(toMonitor),
					updatedAt: Date.now(),
				},
			};
		} catch (e) {
			msg = {
				type: 'status',
				payload: {
					monitors: prev?.payload.monitors ?? [],
					updatedAt: prev?.payload.updatedAt ?? 0,
					error: String(e),
				},
			};
		}
		await this.ctx.storage.put('status', msg);
		return msg;
	}

	async publicMonitor(id: string) {
		const status = await this.ctx.storage.get<ServerToClient>('status');
		return status?.payload.monitors.find((m) => m.id === id);
	}

	async cached<T extends { fetchedAt: number }>(
		key: string,
		ttl: number,
		load: () => Promise<T>,
	): Promise<T> {
		const hit = await this.ctx.storage.get<T>(key);
		if (hit && Date.now() - hit.fetchedAt < ttl) return hit;
		try {
			const fresh = await load();
			await this.ctx.storage.put(key, fresh);
			return fresh;
		} catch (e) {
			if (hit) return hit;
			throw e;
		}
	}

	async report(id: string): Promise<NodeReport | null> {
		if (!(await this.publicMonitor(id))) return null;
		return this.cached(`report:${id}`, REPORT_MS, async () => {
			const body = await this.hetrix<{
				data: Record<string, { uptime: { percentage: number; downtimes: number } }>;
				summary?: { response_time?: Record<string, number> };
			}>(`uptime-monitors/${id}/report?days=30`);
			return {
				days: Object.entries(body.data).map(([date, d]) => ({
					date,
					uptime: d.uptime.percentage,
					downtimes: d.uptime.downtimes,
				})),
				responseTime: body.summary?.response_time ?? {},
				fetchedAt: Date.now(),
			};
		});
	}

	async metrics(id: string, range: MetricsRange): Promise<NodeMetrics | null> {
		if (!(await this.publicMonitor(id))?.hasAgent) return null;
		const hours = metricsRanges[range];
		const ttl = Math.max(60_000, (hours * 3_600_000) / MAX_POINTS);
		return this.cached(`metrics:${id}:${range}`, ttl, async () => {
			const to = Math.floor(Date.now() / 1000);
			const body = await this.hetrix<{
				system: { operating_system: string; uptime: number };
				cpu: { model: string; cores: number };
				memory: { ram_size: number };
				stats: HetrixStat[];
			}>(`uptime-monitors/${id}/server-agent/metrics?from=${to - hours * 3600}&to=${to}`);
			return {
				specs: {
					os: body.system.operating_system,
					cpu: body.cpu.model,
					cores: body.cpu.cores,
					ramBytes: body.memory.ram_size,
					uptimeSec: body.system.uptime,
				},
				points: downsample(body.stats),
				fetchedAt: Date.now(),
			};
		});
	}

	async alarm(): Promise<void> {
		const sockets = this.ctx.getWebSockets();
		if (!sockets.length) return;
		const msg = JSON.stringify(await this.poll());
		for (const ws of sockets) ws.send(msg);
		await this.ctx.storage.setAlarm(Date.now() + POLL_MS);
	}

	async fetch(_req: Request): Promise<Response> {
		const { 0: client, 1: server } = new WebSocketPair();
		this.ctx.acceptWebSocket(server);

		const cached = await this.ctx.storage.get<ServerToClient>('status');
		const fresh =
			cached && Date.now() - cached.payload.updatedAt < POLL_MS && !cached.payload.error;
		server.send(JSON.stringify(fresh ? cached : await this.poll()));

		if (!(await this.ctx.storage.getAlarm())) {
			await this.ctx.storage.setAlarm(Date.now() + POLL_MS);
		}
		return new Response(null, { status: 101, webSocket: client });
	}
}

const app = new Hono<{ Bindings: Env }>();
const statusObject = (env: Env) => {
	const ns = env.SOCKET_OBJECT as unknown as DurableObjectNamespace<SocketObject>;
	return ns.get(ns.idFromName('status'));
};

app.get('/ws', (c) => {
	if (c.req.header('Upgrade') !== 'websocket') {
		return c.body('WebSocket connection required', 426);
	}
	return statusObject(c.env).fetch(c.req.raw);
});

export default app;
