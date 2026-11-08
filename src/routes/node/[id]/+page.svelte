<script lang="ts">
	import { page } from '$app/state';
	import { createQuery } from '@tanstack/svelte-query';
	import MetaList from '$lib/components/MetaList.svelte';
	import PingMap from '$lib/components/PingMap.svelte';
	import ServerMetrics from '$lib/components/ServerMetrics.svelte';
	import UptimeHistory from '$lib/components/UptimeHistory.svelte';
	import { ago, monitorKind, percent, plural } from '$lib/format';
	import { live } from '$lib/live.svelte';
	import { regionLocation } from '$lib/regions';
	import { color, dot, label } from '$lib/status';
	import { trpc } from '$lib/trpc';

	const id = $derived(page.params.id!);
	const node = $derived(live.data?.monitors.find((m) => m.id === id));

	const report = createQuery(() => ({
		queryKey: ['report', id],
		queryFn: () => trpc.report.query({ id }),
	}));
	const days = $derived(report.data?.days ?? []);
	const uptime = $derived(
		days.length ? days.reduce((a, d) => a + d.uptime, 0) / days.length : null,
	);
	const incidents = $derived(days.reduce((a, d) => a + d.downtimes, 0));
	const probes = $derived(
		Object.entries(report.data?.responseTime ?? {})
			.filter(([, ms]) => ms > 0)
			.sort((a, b) => a[1] - b[1]),
	);

	let now = $state(Date.now());
	$effect(() => {
		const t = setInterval(() => (now = Date.now()), 30_000);
		return () => clearInterval(t);
	});
</script>

<svelte:head>
	<title>{node ? `${node.name} | ` : ''}Play Hosting | Status</title>
</svelte:head>

{#if !live.data}
	<div aria-busy="true"></div>
{:else if !node}
	<section class="rounded-2xl border border-line bg-surface px-6 py-10">
		<h1 class="text-xl font-semibold">Service not found</h1>
		<p class="mt-1 text-muted">It may have been renamed or removed from the public page.</p>
	</section>
{:else}
	<section class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1">
		<h1 class="truncate text-2xl font-semibold tracking-tight">{node.name}</h1>
		<p class="flex items-center gap-2 justify-self-end font-medium {color[node.status]}">
			<span class="size-2 self-center rounded-full {dot[node.status]}"></span>
			{label[node.status]}
		</p>
		<p class="text-sm text-faint">
			<MetaList items={[node.category, monitorKind(node.type)]} />
		</p>
		<p class="text-right text-sm text-faint">
			<MetaList
				items={[`Changed ${ago(node.lastChange, now)}`, `checked ${ago(node.lastCheck, now)}`]}
			/>
		</p>
	</section>

	<section class="rounded-2xl border border-line bg-surface p-5">
		<div class="flex items-baseline justify-between">
			<h2 class="text-lg font-medium">Last 30 days</h2>
			{#if report.data}
				<span class="num text-sm text-muted">
					<MetaList items={[`${percent(uptime)} uptime`, plural(incidents, 'incident')]} />
				</span>
			{/if}
		</div>
		{#if report.isError}
			<p class="mt-4 text-muted">History is unavailable right now.</p>
		{:else if !report.data}
			<div class="mt-6 h-2 rounded-full bg-raised" aria-busy="true"></div>
			<div class="mt-4 h-5"></div>
		{:else}
			<div class="fade-in mt-3">
				<UptimeHistory {days} />
			</div>
		{/if}
	</section>

	{#if probes.length}
		<section class="rounded-2xl border border-line bg-surface p-5">
			<h2 class="text-lg font-medium">Response time</h2>
			<div class="mt-4">
				<PingMap origin={regionLocation(node.name)} points={probes} />
			</div>
		</section>
	{/if}

	{#if node.hasAgent}
		<ServerMetrics {id} />
	{/if}
{/if}
