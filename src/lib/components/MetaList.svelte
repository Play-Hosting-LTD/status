<script lang="ts">
	const { items }: { items: string[] } = $props();
</script>

<span class="inline-flex flex-wrap items-center gap-x-2">
	{#each items as item, i (i)}
		{#if i}<span class="size-[3px] rounded-full bg-current opacity-60"></span>{/if}<span
			>{item}</span
		>
	{/each}
</span>
