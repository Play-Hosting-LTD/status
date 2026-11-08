<script lang="ts">
	import { resolve } from '$app/paths';
	import '../app.css';
	import { QueryClient, QueryClientProvider } from '@tanstack/svelte-query';
	import ConnectionToast from '$lib/components/ConnectionToast.svelte';
	import { connect, live } from '$lib/live.svelte';
	import BookOpenText from 'phosphor-svelte/lib/BookOpenText';

	const { children } = $props();

	const queryClient = new QueryClient({
		defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
	});

	$effect(connect);

	const down = $derived(live.data?.monitors.filter((m) => m.status === 'down').length ?? 0);
</script>

{#snippet status()}
	<span
		class="grid size-5 shrink-0 place-items-center rounded-full {down
			? 'bg-bad/15 text-bad'
			: 'bg-ok/15 text-ok'}"
	>
		<svg
			class="size-3"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="2.25"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			{#if down}<path d="M8 4v5M8 12h.01" />{:else}<path d="m3.5 8.5 3 3 6-7" />{/if}
		</svg>
	</span>
	{down ? `${down} service${down === 1 ? '' : 's'} down` : 'All systems operational'}
{/snippet}

<div class="mx-auto flex min-h-dvh max-w-4xl flex-col px-4 sm:px-6">
	<header class="flex items-center justify-between gap-4 py-6 sm:py-8">
		<a href={resolve('/')} class="rounded-md">
			<img src="/logo.svg" alt="play·hosting" class="h-6 sm:h-7" />
		</a>
		<div class="flex items-center gap-4">
			{#if live.data?.monitors.length}
				<p class="fade-in hidden items-center gap-2 text-sm font-medium sm:flex">
					{@render status()}
				</p>
				<span class="hidden h-4 w-px bg-line-strong sm:block" aria-hidden="true"></span>
			{/if}
			<a
				href="https://panel.play.hosting/"
				class="flex h-8 items-center rounded-full bg-gold px-4 text-sm font-medium whitespace-nowrap text-[#121212] transition-colors hover:bg-gold-hi"
			>
				<span class="sm:hidden">Panel</span>
				<span class="hidden sm:inline">Open Panel</span>
			</a>
		</div>
	</header>
	{#if live.data?.monitors.length}
		<p
			class="fade-in mb-6 flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 font-medium sm:hidden"
		>
			{@render status()}
		</p>
	{/if}
	<main class="flex-1 space-y-8 pb-16">
		<QueryClientProvider client={queryClient}>
			{@render children()}
		</QueryClientProvider>
	</main>
	<section
		class="mb-10 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
	>
		<div>
			<h2 class="font-medium">Need support?</h2>
			<p class="text-sm text-muted">Browse the docs or talk to the team on Discord.</p>
		</div>
		<div class="flex gap-2">
			<a
				href="https://help.play.hosting/introduction"
				class="flex h-9 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium transition-colors hover:bg-raised"
			>
				<BookOpenText class="size-4 text-muted" weight="fill" aria-hidden="true" />
				Documentation
			</a>
			<a
				href="https://play.hosting/discord"
				class="flex h-9 items-center gap-2 rounded-full bg-[#5865F2] px-4 text-sm font-medium text-white transition-colors hover:bg-[#4752C4]"
			>
				<svg class="size-4" viewBox="0 0 576 512" aria-hidden="true"
					><path
						fill="currentColor"
						d="M492.5 69.8c-.2-.3-.4-.6-.8-.7-38.1-17.5-78.4-30-119.7-37.1-.4-.1-.8 0-1.1 .1s-.6 .4-.8 .8c-5.5 9.9-10.5 20.2-14.9 30.6-44.6-6.8-89.9-6.8-134.4 0-4.5-10.5-9.5-20.7-15.1-30.6-.2-.3-.5-.6-.8-.8s-.7-.2-1.1-.2c-41.3 7.1-81.6 19.6-119.7 37.1-.3 .1-.6 .4-.8 .7-76.2 113.8-97.1 224.9-86.9 334.5 0 .3 .1 .5 .2 .8s.3 .4 .5 .6c44.4 32.9 94 58 146.8 74.2 .4 .1 .8 .1 1.1 0s.7-.4 .9-.7c11.3-15.4 21.4-31.8 30-48.8 .1-.2 .2-.5 .2-.8s0-.5-.1-.8-.2-.5-.4-.6-.4-.3-.7-.4c-15.8-6.1-31.2-13.4-45.9-21.9-.3-.2-.5-.4-.7-.6s-.3-.6-.3-.9 0-.6 .2-.9 .3-.5 .6-.7c3.1-2.3 6.2-4.7 9.1-7.1 .3-.2 .6-.4 .9-.4s.7 0 1 .1c96.2 43.9 200.4 43.9 295.5 0 .3-.1 .7-.2 1-.2s.7 .2 .9 .4c2.9 2.4 6 4.9 9.1 7.2 .2 .2 .4 .4 .6 .7s.2 .6 .2 .9-.1 .6-.3 .9-.4 .5-.6 .6c-14.7 8.6-30 15.9-45.9 21.8-.2 .1-.5 .2-.7 .4s-.3 .4-.4 .7-.1 .5-.1 .8 .1 .5 .2 .8c8.8 17 18.8 33.3 30 48.8 .2 .3 .6 .6 .9 .7s.8 .1 1.1 0c52.9-16.2 102.6-41.3 147.1-74.2 .2-.2 .4-.4 .5-.6s.2-.5 .2-.8c12.3-126.8-20.5-236.9-86.9-334.5zm-302 267.7c-29 0-52.8-26.6-52.8-59.2s23.4-59.2 52.8-59.2c29.7 0 53.3 26.8 52.8 59.2 0 32.7-23.4 59.2-52.8 59.2zm195.4 0c-29 0-52.8-26.6-52.8-59.2s23.4-59.2 52.8-59.2c29.7 0 53.3 26.8 52.8 59.2 0 32.7-23.2 59.2-52.8 59.2z"
					/></svg
				>
				Discord
			</a>
		</div>
	</section>
	<footer class="flex items-center justify-between border-t border-line py-6 text-sm text-faint">
		<span>&copy; 2026 Timbers Studios Ltd</span>
		{#if live.data?.updatedAt}
			<span class="num"
				>Updated {new Date(live.data.updatedAt).toLocaleTimeString([], {
					hour: '2-digit',
					minute: '2-digit',
				})}</span
			>
		{/if}
	</footer>
</div>

<ConnectionToast />
