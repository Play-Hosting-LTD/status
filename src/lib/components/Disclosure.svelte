<script lang="ts">
	import { untrack, type Snippet } from 'svelte';

	const {
		initial = false,
		class: cls = '',
		head = '',
		summary,
		children,
	}: {
		initial?: boolean;
		class?: string;
		head?: string;
		summary: Snippet;
		children: Snippet;
	} = $props();

	let open = $state(untrack(() => initial));
</script>

<div
	class="transition-colors has-[>button:focus-visible]:border-gold/70 {cls}"
	data-open={open || undefined}
>
	<button
		type="button"
		class="flex w-full items-center gap-3 text-left select-none focus-visible:outline-none {head}"
		aria-expanded={open}
		onclick={() => (open = !open)}
	>
		<svg
			class="chev size-4 shrink-0 text-faint"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" /></svg
		>
		{@render summary()}
	</button>
	<div class="reveal grid" class:open>
		<div class="min-h-0 overflow-hidden" inert={!open}>
			{@render children()}
		</div>
	</div>
</div>

<style>
	.reveal {
		grid-template-rows: 0fr;
		opacity: 0;
		transition:
			grid-template-rows 280ms cubic-bezier(0.25, 1, 0.5, 1),
			opacity 200ms ease-out;
	}
	.reveal.open {
		grid-template-rows: 1fr;
		opacity: 1;
	}
</style>
