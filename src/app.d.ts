declare global {
	namespace App {
		interface Platform {
			env: Omit<Cloudflare.Env, 'SOCKET_OBJECT'> & {
				SOCKET_OBJECT: DurableObjectNamespace<import('../worker/src/worker').SocketObject>;
			};
			context: ExecutionContext;
		}
	}
}

export {};
