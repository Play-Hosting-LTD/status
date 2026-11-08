<script lang="ts">
	import type { Monitor } from 'common';
	import { dot } from '$lib/status';

	const { ms }: { ms: Monitor[] } = $props();

	const order: Monitor['status'][] = ['up', 'maintenance', 'paused', 'down'];

	const parts = $derived(
		order.map((s) => ({ s, n: ms.filter((m) => m.status === s).length })).filter((p) => p.n),
	);

	const uptime = $derived(ms.length ? ms.reduce((a, m) => a + m.uptime, 0) / ms.length : 0);
</script>

<span class="flex items-center gap-4">
	<span class="hidden h-1.5 w-28 gap-0.5 sm:flex" aria-hidden="true">
		{#each parts as p (p.s)}
			<span class="min-w-1.5 rounded-full {dot[p.s]}" style:flex-grow={p.n}></span>
		{/each}
	</span>
	<span class="num w-20 text-right text-muted"
		>{uptime.toFixed(2)}%<span class="sr-only"> uptime</span></span
	>
</span>
