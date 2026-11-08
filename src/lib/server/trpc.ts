import type { RequestEvent } from '@sveltejs/kit';
import { initTRPC, TRPCError } from '@trpc/server';
import { metricsRanges, type MetricsRange } from 'common';
import { z } from 'zod';

export function createContext(event: RequestEvent) {
	const ns = event.platform?.env.SOCKET_OBJECT;
	if (!ns) throw new Error('SOCKET_OBJECT binding is not available');
	return { status: ns.get(ns.idFromName('status')) };
}

const t = initTRPC.context<ReturnType<typeof createContext>>().create();

const monitorId = z.string().regex(/^[0-9a-f]{32}$/);
const range = z.enum(Object.keys(metricsRanges) as [MetricsRange, ...MetricsRange[]]);

function found<T>(value: T | null): T {
	if (value === null) throw new TRPCError({ code: 'NOT_FOUND' });
	return value;
}

export const appRouter = t.router({
	report: t.procedure
		.input(z.object({ id: monitorId }))
		.query(async ({ ctx, input }) => found(await ctx.status.report(input.id))),
	metrics: t.procedure
		.input(z.object({ id: monitorId, range }))
		.query(async ({ ctx, input }) => found(await ctx.status.metrics(input.id, input.range))),
});

export type AppRouter = typeof appRouter;
