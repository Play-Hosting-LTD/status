<script lang="ts">
	import type { NodeReport } from 'common';
	import { plural } from '$lib/format';
	import { dayTone } from '$lib/status';

	const DAYS = 30;

	const { days }: { days: NodeReport['days'] } = $props();

	const dayLabel = (d: Date) =>
		d.toLocaleDateString([], {
			month: 'short',
			day: 'numeric',
			timeZone: 'UTC',
		});

	const slots = $derived.by(() => {
		const byDate = new Map(days.map((d) => [d.date, d]));
		const today = new Date();
		return Array.from({ length: DAYS }, (_, i) => {
			const d = new Date(
				Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (DAYS - 1 - i)),
			);
			const day = byDate.get(d.toISOString().slice(0, 10));
			return { label: dayLabel(d), day, tone: dayTone(day) };
		});
	});

	const legend = $derived([...new Map(slots.map((s) => [s.tone.name, s.tone])).values()]);

	let hover = $state<number | null>(null);
	let tipAt = $state(DAYS - 1);

	$effect(() => {
		if (hover !== null) tipAt = hover;
	});

	const tip = $derived(slots[tipAt]);

	let list = $state<HTMLOListElement>();

	function move(e: KeyboardEvent) {
		const next = {
			ArrowLeft: tipAt - 1,
			ArrowRight: tipAt + 1,
			Home: 0,
			End: DAYS - 1,
		}[e.key];
		if (next === undefined) return;
		e.preventDefault();
		const i = Math.max(0, Math.min(DAYS - 1, next));
		(list?.children[i] as HTMLElement | undefined)?.focus();
	}
</script>

<div class="relative">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<ol
		bind:this={list}
		class="flex"
		aria-label="Daily uptime, last {DAYS} days. Use arrow keys to move between days."
		onmouseleave={() => (hover = null)}
		onkeydown={move}
	>
		{#each slots as s, i (s.label)}
			{@const first = i === 0 || slots[i - 1]!.tone.bar !== s.tone.bar}
			{@const last = i === DAYS - 1 || slots[i + 1]!.tone.bar !== s.tone.bar}
			<li
				class="group/day flex-1 py-3 outline-none {last && i < DAYS - 1 ? 'pr-1' : ''}"
				tabindex={i === tipAt ? 0 : -1}
				aria-label="{s.label}: {s.tone.name}{s.day ? `, ${s.day.uptime.toFixed(2)}% uptime` : ''}"
				onmouseenter={() => (hover = i)}
				onfocus={() => (hover = i)}
				onblur={() => (hover = null)}
			>
				<span
					class="block h-2 group-focus-visible/day:rounded-full group-focus-visible/day:outline-2 group-focus-visible/day:outline-offset-2 group-focus-visible/day:outline-gold {s
						.tone.bar} {first ? 'rounded-l-full' : ''} {last ? 'rounded-r-full' : ''} {hover === i
						? 'brightness-125'
						: ''}"
				></span>
			</li>
		{/each}
	</ol>
	{#if tip}
		<div
			class="pointer-events-none absolute top-full z-10 mt-2 w-60 origin-top overflow-hidden rounded-xl border border-line-strong bg-surface shadow-[0_12px_32px_-8px_rgb(0_0_0/0.7)] transition-[left,opacity,scale,translate] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] {hover ===
			null
				? '-translate-y-1 scale-[0.96] opacity-0'
				: ''}"
			aria-hidden={hover === null}
			style:left="clamp(0px, calc({((tipAt + 0.5) / DAYS) * 100}% - 7.5rem), calc(100% - 15rem))"
		>
			<div class="px-4 py-3 {tip.tone.head}">
				<p class="font-medium {tip.tone.text}">{tip.tone.name}</p>
				{#if tip.day?.downtimes}
					<p class="num text-sm {tip.tone.text} opacity-80">
						{plural(tip.day.downtimes, 'downtime')}
					</p>
				{/if}
			</div>
			<div class="flex justify-between border-t border-line px-4 py-3 text-sm">
				<span>{tip.label}</span>
				<span class="num text-muted">{tip.day ? `${tip.day.uptime.toFixed(2)}%` : ''}</span>
			</div>
		</div>
	{/if}
</div>
<div class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-faint">
	{#each legend as l (l.name)}
		<span class="flex items-center gap-1.5">
			<span class="h-1.5 w-3 rounded-full {l.bar}"></span>
			{l.name}
		</span>
	{/each}
</div>
