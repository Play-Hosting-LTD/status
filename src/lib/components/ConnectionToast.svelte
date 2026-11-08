<script lang="ts">
	import { live } from '$lib/live.svelte';

	let seen = $state(false);
	let visible = $state(true);
	let done = $state(false);

	$effect(() => {
		done = false;
		if (!live.connected) {
			visible = true;
			return;
		}
		const ts = [
			setTimeout(() => ((done = true), (seen = true)), 1500),
			setTimeout(() => (visible = false), 2900),
		];
		return () => ts.forEach(clearTimeout);
	});

	const text = $derived(done ? 'Connected' : seen ? 'Reconnecting...' : 'Connecting...');
</script>

<div
	role="status"
	aria-live="polite"
	class="toast fixed bottom-6 left-1/2 z-50 flex items-center gap-2.5 rounded-full border border-line-strong bg-raised py-2 pr-4 pl-2.5 text-sm shadow-[0_8px_24px_-6px_rgb(0_0_0/0.6)]"
	class:hidden-toast={!visible}
	class:ok={done}
>
	<svg class="size-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
		<circle class="ring" cx="10" cy="10" r="8" stroke-width="2" />
		<path
			class="check"
			d="m6.5 10.5 2.5 2.5 4.5-5.5"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>
	<span class={done ? 'text-fg' : 'text-muted'}>{text}</span>
</div>

<style>
	.toast {
		translate: -50% 0;
		transition:
			opacity 300ms cubic-bezier(0.22, 1, 0.36, 1),
			translate 300ms cubic-bezier(0.22, 1, 0.36, 1),
			scale 300ms cubic-bezier(0.22, 1, 0.36, 1),
			filter 300ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.hidden-toast {
		opacity: 0;
		translate: -50% 12px;
		scale: 0.96;
		filter: blur(4px);
		pointer-events: none;
	}
	.ring {
		stroke: var(--color-gold);
		stroke-linecap: round;
		stroke-dasharray: 14 50.3;
		transform-origin: center;
		animation: spin 800ms linear infinite;
		transition:
			stroke-dasharray 350ms cubic-bezier(0.22, 1, 0.36, 1),
			stroke 350ms ease-out;
	}
	.check {
		stroke: var(--color-ok);
		stroke-dasharray: 12;
		stroke-dashoffset: 12;
		transition: stroke-dashoffset 300ms cubic-bezier(0.22, 1, 0.36, 1) 200ms;
	}
	.ok .ring {
		stroke: var(--color-ok);
		stroke-dasharray: 50.3 0;
		animation-play-state: paused;
	}
	.ok .check {
		stroke-dashoffset: 0;
	}
	@keyframes spin {
		to {
			rotate: 360deg;
		}
	}
</style>
