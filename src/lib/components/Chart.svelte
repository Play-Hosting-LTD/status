<script lang="ts">
	import type { NodeMetrics } from 'common';
	import type { Component } from 'svelte';

	type Point = NodeMetrics['points'][number];
	type Key = Exclude<keyof Point, 't'>;

	const {
		title,
		points,
		series,
		format,
		cap,
	}: {
		title: string;
		points: Point[];
		series: { key: Key; label: string; color: string; icon?: Component }[];
		format: (v: number) => string;
		cap?: number;
	} = $props();

	const W = 600;
	const H = 120;

	function nice(v: number) {
		const p = 10 ** Math.floor(Math.log10(v));
		return ([1, 2, 5, 10].find((m) => m * p >= v) ?? 10) * p;
	}

	const top = $derived.by(() => {
		const peak = Math.max(...points.flatMap((p) => series.map((s) => p[s.key])));
		const t = nice(Math.max(peak * 1.25, cap ? cap / 100 : 1));
		return cap ? Math.min(cap, t) : t;
	});

	function line(k: Key) {
		const n = points.length;
		const xs = points.map((_, i) => (i / Math.max(1, n - 1)) * W);
		const ys = points.map((p) => H - (Math.min(p[k], top) / top) * H);
		if (n < 3) return xs.map((x, i) => `${i ? 'L' : 'M'}${x},${ys[i]}`).join('');
		const d = xs.slice(1).map((x, i) => (ys[i + 1]! - ys[i]!) / (x - xs[i]!));
		const m = xs.map((_, i) => {
			if (i === 0) return d[0]!;
			if (i === n - 1) return d[n - 2]!;
			const a = d[i - 1]!;
			const b = d[i]!;
			return a * b <= 0 ? 0 : (3 * (a + b)) / ((2 * (a + b)) / a + (a + b) / b) || 0;
		});

		let path = `M${xs[0]},${ys[0]}`;

		for (let i = 0; i < n - 1; i++) {
			const h = (xs[i + 1]! - xs[i]!) / 3;
			path += `C${xs[i]! + h},${ys[i]! + m[i]! * h} ${xs[i + 1]! - h},${ys[i + 1]! - m[i + 1]! * h} ${xs[i + 1]},${ys[i + 1]}`;
		}

		return path;
	}

	let hi = $state<number | null>(null);
	let at = $state(0);

	$effect(() => {
		if (hi !== null) at = hi;
	});

	const shown = $derived(hi === null ? points.at(-1) : points[hi]);
	const xAt = (i: number) => (i / Math.max(1, points.length - 1)) * 100;
	const yAt = (v: number) => 100 - (Math.min(v, top) / top) * 100;

	const when = (t: number) =>
		new Date(t < 1e12 ? t * 1000 : t).toLocaleString([], {
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		});

	function track(e: PointerEvent) {
		const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
		hi = Math.round(f * (points.length - 1));
	}

	const area = (k: Key) => `${line(k)}L${W},${H}L0,${H}Z`;
</script>

<figure class="overflow-clip rounded-2xl border border-line bg-surface p-4">
	<figcaption class="flex items-baseline justify-between gap-3 text-sm">
		<span class="font-medium text-fg">{title}</span>
		<span class="num flex gap-3">
			{#each series as s (s.key)}
				<span class="flex items-center gap-1" style:color={s.color}>
					{#if s.icon}
						<s.icon class="size-3.5" weight="fill" aria-hidden="true" />
						<span class="sr-only">{s.label}</span>
					{:else}
						{s.label}
					{/if}
					{shown ? format(shown[s.key]) : 'n/a'}
				</span>
			{/each}
		</span>
	</figcaption>
	<div
		class="relative mt-3 h-24 cursor-crosshair touch-none"
		role="presentation"
		onpointermove={track}
		onpointerdown={track}
		onpointerleave={() => (hi = null)}
	>
		{#if points[at]}
			<div class="layer" class:on={hi !== null} style:translate="{xAt(at)}% 0">
				<span class="absolute inset-y-0 left-0 w-px bg-line-strong"></span>
			</div>
		{/if}
		<svg
			viewBox="0 0 {W} {H}"
			preserveAspectRatio="none"
			class="size-full overflow-visible"
			role="img"
			aria-label="{title} over time"
		>
			{#each [0, 0.5, 1] as y (y)}
				<line
					x1="0"
					x2={W}
					y1={y * H}
					y2={y * H}
					stroke="var(--color-line)"
					stroke-dasharray={y === 1 ? '' : '4 4'}
					vector-effect="non-scaling-stroke"
				/>
			{/each}
			{#each series as s (s.key)}
				<path d={area(s.key)} fill={s.color} fill-opacity="0.04" />
				<path
					d={line(s.key)}
					fill="none"
					stroke={s.color}
					stroke-width="1.5"
					stroke-linejoin="round"
					vector-effect="non-scaling-stroke"
				/>
			{/each}
		</svg>
		{#if points[at]}
			{#each series as s (s.key)}
				<div
					class="layer"
					class:on={hi !== null}
					style:translate="{xAt(at)}% {yAt(points[at]![s.key])}%"
				>
					<span
						class="absolute top-0 left-0 size-2.5 -translate-1/2 rounded-full border-2 border-surface"
						style:background={s.color}
					></span>
				</div>
			{/each}
		{/if}
	</div>
	<p class="num mt-1 flex justify-between text-xs text-faint">
		<span>{hi !== null && shown ? when(shown.t) : 'Now'}</span>
		<span>max {format(top)}</span>
	</p>
</figure>

<style>
	.layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0;
		transition:
			translate 180ms cubic-bezier(0.25, 1, 0.5, 1),
			opacity 150ms ease;
	}
	.layer.on {
		opacity: 1;
	}
</style>
