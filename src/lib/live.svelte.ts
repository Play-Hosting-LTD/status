import { env } from '$env/dynamic/public';
import type { ServerToClient } from 'common';

const workerUrl = env.PUBLIC_WORKER_URL ?? 'ws://localhost:8787';

export const live = $state({
	data: null as ServerToClient['payload'] | null,
	connected: false,
});

export function connect() {
	let ws: WebSocket;
	let retry: ReturnType<typeof setTimeout>;
  let closed = false;

	const open = () => {
		ws = new WebSocket(`${workerUrl}/ws`);
		ws.onopen = () => (live.connected = true);
		ws.onmessage = (e) => (live.data = (JSON.parse(e.data) as ServerToClient).payload);
		ws.onclose = () => {
			live.connected = false;
			if (!closed) retry = setTimeout(open, 3000);
		};
  };

	open();

  return () => {
		closed = true;
		clearTimeout(retry);
		ws.close();
	};
}
