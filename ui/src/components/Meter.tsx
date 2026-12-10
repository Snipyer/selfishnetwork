/**
 * Last-minute traffic as a level meter: one bar per sample, scaled to the
 * series' own peak. Older bars sit in dim ink; the newest bar is lit.
 */
export function Meter({ values, width = 120, height = 26 }: { values: number[]; width?: number; height?: number }) {
	const n = 60
	const vals = Array.from({ length: n }, (_, i) => values[values.length - n + i] ?? 0)
	const hasData = vals.some((v) => v > 0)
	const max = Math.max(1, ...vals)
	const w = width / n

	return (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} data-empty={!hasData || undefined} aria-hidden>
			{vals.map((v, i) => {
				const h = Math.max(1, (v / max) * (height - 2))
				return <rect key={i} x={i * w} y={height - h} width={Math.max(1, w - 0.8)} height={h} className={i === n - 1 ? 'now' : undefined} />
			})}
		</svg>
	)
}
