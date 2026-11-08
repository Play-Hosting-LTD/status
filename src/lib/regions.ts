export type LonLat = [lon: number, lat: number];

const REGIONS: Record<string, { name: string; at: LonLat }> = {
	gb: { name: 'United Kingdom', at: [-0.13, 51.51] },
	nyc: { name: 'New York', at: [-74, 40.71] },
	lax: { name: 'Los Angeles', at: [-118.24, 34.05] },
	ams: { name: 'Amsterdam', at: [4.9, 52.37] },
	na: { name: 'North America', at: [-73.88, 45.31] },
	de: { name: 'Germany', at: [8.68, 50.11] },
	fr: { name: 'France', at: [2.35, 48.86] },
};

export const regionCode = (monitorName: string) =>
	/^play-([a-z]+)-/i.exec(monitorName)?.[1]?.toLowerCase() ?? null;

export function regionName(monitorName: string) {
	const code = regionCode(monitorName);
	return code ? (REGIONS[code]?.name ?? code.toUpperCase()) : 'Other';
}

export function regionLocation(monitorName: string) {
	const code = regionCode(monitorName);
	return code ? (REGIONS[code]?.at ?? null) : null;
}

export const PROBES: Record<string, LonLat> = {
	new_york: [-74, 40.71],
	san_francisco: [-122.42, 37.77],
	los_angeles: [-118.24, 34.05],
	dallas: [-96.8, 32.78],
	miami: [-80.19, 25.76],
	chicago: [-87.63, 41.88],
	seattle: [-122.33, 47.61],
	toronto: [-79.38, 43.65],
	sao_paulo: [-46.63, -23.55],
	london: [-0.13, 51.51],
	amsterdam: [4.9, 52.37],
	frankfurt: [8.68, 50.11],
	paris: [2.35, 48.86],
	warsaw: [21.01, 52.23],
	stockholm: [18.07, 59.33],
	madrid: [-3.7, 40.42],
	bucharest: [26.1, 44.43],
	istanbul: [28.98, 41.01],
	johannesburg: [28.05, -26.2],
	dubai: [55.27, 25.2],
	mumbai: [72.88, 19.08],
	singapore: [103.82, 1.35],
	hong_kong: [114.17, 22.32],
	tokyo: [139.69, 35.69],
	seoul: [126.98, 37.57],
	sydney: [151.21, -33.87],
};
