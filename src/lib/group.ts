import type { Monitor } from 'common';
import { regionName } from './regions';

const FREE = 'Free Hosting';
const ORDER = ['Dedicated Customers', 'Play Hosting Proxy', 'CDN', 'Services'];

export function groupMonitors(ms: Monitor[]) {
  const groups = new Map<string, Map<string, Monitor[]>>();

	for (const m of ms) {
		const cat = m.category || 'Other';

    const free = cat.startsWith(FREE);
		const name = free ? FREE : cat;
		const sub = free ? cat.replace(/^Free Hosting\s*-?\s*/, '') || 'Other' : regionName(m.name);
    const subs = groups.get(name) ?? groups.set(name, new Map()).get(name)!;

		subs.set(sub, [...(subs.get(sub) ?? []), m]);
  }

	const rank = (n: string) =>
		n === FREE ? Infinity : ORDER.includes(n) ? ORDER.indexOf(n) : ORDER.length;

  return [...groups]
		.map(([name, subs]) => ({
			name,
			subs:
				name !== FREE && subs.size === 1
					? [{ name: '', ms: [...subs.values()][0]! }]
					: [...subs].map(([name, ms]) => ({ name, ms })),
		}))
		.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
}
