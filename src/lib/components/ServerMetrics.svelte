<script lang="ts">
	import { createQuery, keepPreviousData } from '@tanstack/svelte-query';
	import { metricsRanges, type MetricsRange } from 'common';
	import ArrowDown from 'phosphor-svelte/lib/ArrowDown';
	import ArrowUp from 'phosphor-svelte/lib/ArrowUp';
	import Cpu from 'phosphor-svelte/lib/Cpu';
	import HardDrive from 'phosphor-svelte/lib/HardDrive';
	import Memory from 'phosphor-svelte/lib/Memory';
	import { bits, duration, gigabytes, percent } from '$lib/format';
	import { trpc } from '$lib/trpc';
	import Chart from './Chart.svelte';
	import MetaList from './MetaList.svelte';
	import RangePicker from './RangePicker.svelte';

	const GOLD = '#eac971';
	const BLUE = '#6fa8f2';
	const ranges = Object.keys(metricsRanges) as MetricsRange[];

	const { id }: { id: string } = $props();

	let range = $state<MetricsRange>('24h');
	const query = createQuery(() => ({
		queryKey: ['metrics', id, range],
		queryFn: () => trpc.metrics.query({ id, range }),
		placeholderData: keepPreviousData,
	}));
	const metrics = $derived(query.data);
	const pct = (v: number) => percent(v, 1);
</script>

<section class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h2 class="text-lg font-medium">Server</h2>
			{#if metrics}
				<p class="text-sm text-muted">
					<MetaList
						items={[
							metrics.specs.os,
							`${metrics.specs.cores} cores`,
							`${gigabytes(metrics.specs.ramBytes)} RAM`,
							`booted ${duration(metrics.specs.uptimeSec)} ago`,
						]}
					/>
				</p>
			{/if}
		</div>
		<RangePicker options={ranges} bind:value={range} label="Time range" />
	</div>
	{#if query.isError && !metrics}
		<p class="text-muted">Server stats are unavailable right now.</p>
	{:else if !metrics}
		<div class="grid gap-3 sm:grid-cols-2" aria-busy="true">
			{#each ranges as r (r)}
				<div class="h-[178px] rounded-2xl border border-line bg-surface"></div>
			{/each}
		</div>
	{:else}
		<div
			class="fade-in grid gap-3 transition-[opacity,filter] duration-300 ease-out sm:grid-cols-2 {query.isPlaceholderData
				? 'opacity-40 blur-[2px]'
				: ''}"
			aria-busy={query.isPlaceholderData}
		>
			<Chart
				title="CPU"
				points={metrics.points}
				series={[{ key: 'cpu', label: 'cpu', color: GOLD, icon: Cpu }]}
				format={pct}
				cap={100}
			/>
			<Chart
				title="Memory"
				points={metrics.points}
				series={[{ key: 'ram', label: 'ram', color: GOLD, icon: Memory }]}
				format={pct}
				cap={100}
			/>
			<Chart
				title="Network"
				points={metrics.points}
				series={[
					{ key: 'netIn', label: 'in', color: GOLD, icon: ArrowDown },
					{ key: 'netOut', label: 'out', color: BLUE, icon: ArrowUp },
				]}
				format={bits}
			/>
			<Chart
				title="Disk"
				points={metrics.points}
				series={[{ key: 'disk', label: 'disk', color: GOLD, icon: HardDrive }]}
				format={pct}
				cap={100}
			/>
		</div>
	{/if}
</section>
