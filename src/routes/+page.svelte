<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Monitor } from 'common';
	import { groupMonitors } from '$lib/group';
	import Disclosure from '$lib/components/Disclosure.svelte';
	import HealthBar from '$lib/components/HealthBar.svelte';
	import { live } from '$lib/live.svelte';
	import { dot, label } from '$lib/status';

	const monitors = $derived(live.data?.monitors ?? []);
	const groups = $derived(groupMonitors(monitors));
	const notUp = (ms: Monitor[]) => ms.filter((m) => m.status !== 'up').length;
</script>

<svelte:head>
	<title>Play Hosting | Status</title>
</svelte:head>

{#snippet rows(ms: Monitor[])}
	<ul class="py-1">
		{#each ms as m (m.id)}
			<li>
				<a
					href={resolve('/node/[id]', { id: m.id })}
					class="flex items-center gap-3 rounded-xl px-4 py-2.5 transition-colors hover:bg-raised"
				>
					<span class="size-2 shrink-0 rounded-full {dot[m.status]}"></span>
					<span class="min-w-0 flex-1 truncate">{m.name}</span>
					<span class="sr-only">{label[m.status]}</span>
					<span class="text-sm"><HealthBar ms={[m]} /></span>
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

{#if !live.data}
	<div class="space-y-4" aria-busy="true">
		<div class="h-10 w-72 animate-pulse rounded-lg bg-surface"></div>
		{#each [0, 1, 2] as i (i)}
			<div class="h-16 animate-pulse rounded-2xl bg-surface"></div>
		{/each}
	</div>
{:else if !monitors.length}
	<section class="rounded-2xl border border-line bg-surface px-6 py-10">
		<h1 class="text-xl font-semibold">Monitoring unavailable</h1>
		<p class="mt-1 text-muted">
			We can't reach our monitoring provider right now. This page will update on its own once it's
			back.
		</p>
	</section>
{:else}
	<h1 class="sr-only">Service status</h1>
	{#if live.data.error}
		<p class="text-sm text-warn">
			Showing the last known status; fresh data is temporarily unavailable.
		</p>
	{/if}

	<section class="space-y-6">
		{#each groups as g (g.name)}
			{@const ms = g.subs.flatMap((s) => s.ms)}
			{@const issues = notUp(ms)}
			<div class="stack">
				<Disclosure
					initial={issues > 0}
					class="overflow-hidden rounded-2xl border border-line bg-surface"
					head="hover:bg-raised/60 px-5 py-4 transition-colors"
				>
					{#snippet summary()}
						<span class="truncate text-lg font-medium">{g.name}</span>
						<span class="num text-faint">{ms.length}<span class="sr-only"> services</span></span>
						<span class="ml-auto"><HealthBar {ms} /></span>
					{/snippet}
					{#if g.subs.length === 1 && !g.subs[0]!.name}
						<div class="border-t border-line px-1">
							{@render rows(ms)}
						</div>
					{:else}
						<div class="ml-7 space-y-2 pt-2 pr-3 pb-3">
							{#each g.subs as sub, i (sub.name)}
								<div class="relative pl-5">
									<span
										class="absolute -top-2 left-0 h-[33px] w-4 rounded-bl-[10px] border-b border-l border-line"
									></span>
									{#if i < g.subs.length - 1}
										<span class="absolute top-0 -bottom-2 left-0 border-l border-line"></span>
									{/if}
									<Disclosure
										initial={notUp(sub.ms) > 0}
										class="overflow-hidden rounded-xl border border-line bg-bg/40"
										head="hover:bg-raised/60 px-5 py-3 transition-colors"
									>
										{#snippet summary()}
											<span class="truncate">{sub.name}</span>
											<span class="num text-sm text-faint"
												>{sub.ms.length}<span class="sr-only"> services</span></span
											>
											<span class="ml-auto text-sm"><HealthBar ms={sub.ms} /></span>
										{/snippet}
										<div class="border-t border-line px-1">
											{@render rows(sub.ms)}
										</div>
									</Disclosure>
								</div>
							{/each}
						</div>
					{/if}
				</Disclosure>
			</div>
		{/each}
	</section>
{/if}
