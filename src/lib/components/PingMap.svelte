<script lang="ts">
	import { titleCase } from '$lib/format';
	import { PROBES, type LonLat } from '$lib/regions';

	const { origin, points }: { origin: LonLat | null; points: [probe: string, ms: number][] } =
		$props();

	const W = 1280;
	const H = 630;
	const R = W / (2 * Math.PI);

	const project = ([lon, lat]: LonLat) => ({
		x: ((lon + 168.7) / 360) * W,
		y: 402 - R * 1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * lat * Math.PI) / 180)),
	});

	const home = $derived(origin ? project(origin) : null);

	const lines = $derived(
		points
			.filter(([k]) => PROBES[k])
			.map(([k, ms]) => {
				const p = project(PROBES[k]!);
				if (!home) return { k, ms, ...p, path: '', cx: p.x, cy: p.y };
				const lift = Math.hypot(home.x - p.x, home.y - p.y) * 0.25;
				const cx = (p.x + home.x) / 2;
				const cy = (p.y + home.y) / 2 - lift;
				const path = `M${p.x},${p.y} Q${cx},${cy} ${home.x},${home.y}`;
				return { k, ms, ...p, path, cx, cy };
			}),
	);

	const spots = $derived(
		lines.map((s) => {
			const right = s.x / W <= 0.8;
			const dirs: [number, number][] = [[s.cx - s.x, s.cy - s.y]];
			if (home && Math.hypot(home.x - s.x, home.y - s.y) < 15)
				for (const o of lines) dirs.push([o.cx - home.x, o.cy - home.y]);
			const below = dirs.some(
				([dx, dy]) => (right ? dx > 0 : dx < 0) && Math.abs(dy) < Math.abs(dx),
			);
			return {
				...s,
				translate: below ? '-50% 10px' : right ? '10px -50%' : 'calc(-100% - 10px) -50%',
			};
		}),
	);
</script>

<div class="relative aspect-[1280/630] w-full">
	<img src="/map.svg" alt="" class="absolute inset-0 size-full opacity-[0.07]" />
	<svg viewBox="0 0 {W} {H}" class="absolute inset-0 size-full" aria-hidden="true">
		{#each spots as s (s.k)}
			{#if s.path}
				<path
					d={s.path}
					fill="none"
					stroke="var(--color-gold)"
					stroke-opacity="0.18"
					stroke-width="1.5"
					vector-effect="non-scaling-stroke"
				/>
				<path
					class="flow"
					d={s.path}
					fill="none"
					stroke="var(--color-gold)"
					stroke-width="1.5"
					stroke-linecap="round"
					pathLength="100"
					vector-effect="non-scaling-stroke"
				/>
			{/if}
			<circle
				cx={s.x}
				cy={s.y}
				r="5"
				fill="var(--color-fg)"
				stroke="var(--color-surface)"
				stroke-width="3"
			/>
		{/each}
		{#if home}
			<circle
				cx={home.x}
				cy={home.y}
				r="7"
				fill="var(--color-gold)"
				stroke="var(--color-surface)"
				stroke-width="3"
			/>
		{/if}
	</svg>
	{#each spots as s (s.k)}
		<span
			class="pointer-events-none absolute flex items-baseline gap-1.5 text-xs whitespace-nowrap"
			style:left="{(s.x / W) * 100}%"
			style:top="{(s.y / H) * 100}%"
			style:translate={s.translate}
		>
			<span class="text-muted">{titleCase(s.k)}</span>
			<span class="num text-fg">{Math.round(s.ms)} ms</span>
		</span>
	{/each}
</div>

<style>
	.flow {
		stroke-dasharray: 6 94;
		animation: flow 2.4s linear infinite;
	}
	@media (prefers-reduced-motion: reduce) {
		.flow {
			display: none;
		}
	}
	@keyframes flow {
		from {
			stroke-dashoffset: 100;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
</style>
