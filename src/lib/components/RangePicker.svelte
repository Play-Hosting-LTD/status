<script lang="ts" generics="T extends string">
	let {
		options,
		value = $bindable(),
		label,
	}: { options: readonly T[]; value: T; label: string } = $props();
</script>

<div
	class="relative grid auto-cols-fr grid-flow-col rounded-full border border-line bg-surface p-0.5"
	role="group"
	aria-label={label}
>
	<span
		class="absolute inset-y-0.5 left-0.5 rounded-full bg-line-strong transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]"
		style:width="calc((100% - 0.25rem) / {options.length})"
		style:transform="translateX({options.indexOf(value) * 100}%)"
	></span>
	{#each options as option (option)}
		<button
			type="button"
			class="num relative h-7 px-3 text-xs transition-colors duration-150 {value === option
				? 'text-fg'
				: 'text-muted hover:text-fg'}"
			aria-pressed={value === option}
			onclick={() => (value = option)}>{option}</button
		>
	{/each}
</div>
