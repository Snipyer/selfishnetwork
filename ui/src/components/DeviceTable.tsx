import { useEffect, useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, BanIcon, CheckIcon, ChevronDownIcon, ChevronUpIcon, PencilIcon, RotateCcwIcon, WifiOffIcon, XIcon } from 'lucide-react'
import type { Command, Device } from '../lib/protocol'
import type { Stats } from '../lib/useCore'
import { fmtByteRate, fmtBytes } from '../lib/format'
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip'
import { Meter } from './Meter'

type Role = 'self' | 'gateway' | 'host'
type SortKey = 'ip' | 'name' | 'down' | 'up' | 'traffic' | 'state'

interface Props {
	devices: Device[]
	stats: Record<string, Stats>
	history: Record<string, number[]>
	selfIp?: string
	gatewayIp?: string
	send: (cmd: Command) => void
}

const STATE_RANK: Record<Role, number> = { self: 0, gateway: 1, host: 2 }

function roleOf(d: Device, selfIp?: string, gatewayIp?: string): Role {
	return d.ip === selfIp ? 'self' : d.ip === gatewayIp ? 'gateway' : 'host'
}

function nameOf(d: Device) {
	return d.nickname || d.hostname || d.vendor || ''
}

/** Value a device sorts by for the given column; ties fall back to IP. */
function sortValue(d: Device, key: SortKey, stats: Stats | undefined, role: Role): number | string {
	switch (key) {
		case 'name':
			// Unnamed devices sort after named ones.
			return nameOf(d).toLowerCase() || '￿'
		case 'down':
			return stats?.down_bps ?? 0
		case 'up':
			return stats?.up_bps ?? 0
		case 'traffic':
			// Total bytes moved since intercepted — the figure shown in the tooltip.
			return (stats?.down_total ?? 0) + (stats?.up_total ?? 0)
		case 'state':
			return STATE_RANK[role] * 10 + (d.cut ? 2 : d.intercepted ? 1 : 0)
		case 'ip':
		default:
			return ipNum(d.ip)
	}
}

export function DeviceTable({ devices, stats, history, selfIp, gatewayIp, send }: Props) {
	const [sortKey, setSortKey] = useState<SortKey>('ip')
	const [asc, setAsc] = useState(true)

	const onSort = (key: SortKey) => {
		if (key === sortKey) setAsc((a) => !a)
		else {
			setSortKey(key)
			// Bandwidth columns are most useful busiest-first.
			setAsc(!(key === 'down' || key === 'up' || key === 'traffic'))
		}
	}

	if (devices.length === 0) {
		return (
			<div className="sn-empty">
				<WifiOffIcon aria-hidden />
				<p className="sn-empty-title">No devices yet</p>
				<p className="sn-empty-body">Scan the network to find everything connected to it.</p>
			</div>
		)
	}

	const sorted = [...devices].sort((a, b) => {
		const av = sortValue(a, sortKey, stats[a.ip], roleOf(a, selfIp, gatewayIp))
		const bv = sortValue(b, sortKey, stats[b.ip], roleOf(b, selfIp, gatewayIp))
		let cmp = typeof av === 'string' ? av.localeCompare(bv as string) : (av as number) - (bv as number)
		if (cmp === 0) cmp = ipNum(a.ip) - ipNum(b.ip)
		return asc ? cmp : -cmp
	})

	const hosts = devices.filter((d) => roleOf(d, selfIp, gatewayIp) === 'host')
	const anyIntercepted = hosts.some((d) => d.intercepted)
	const allIntercepted = anyIntercepted && hosts.every((d) => d.intercepted)

	const Sort = ({ k, label, right }: { k: SortKey; label: string; right?: boolean }) => (
		<th className={right ? 'num' : undefined} aria-sort={sortKey === k ? (asc ? 'ascending' : 'descending') : 'none'}>
			<button type="button" className="sn-sort" data-active={sortKey === k || undefined} onClick={() => onSort(k)}>
				<span>{label}</span>
				{sortKey === k && (asc ? <ChevronUpIcon /> : <ChevronDownIcon />)}
			</button>
		</th>
	)

	return (
		<table className="sn-table">
			<colgroup>
				<col className="c-toggle" />
				<col className="c-ip" />
				<col className="c-device" />
				<col className="c-rate" />
				<col className="c-rate" />
				<col className="c-graph" />
				<col className="c-state" />
				<col className="c-ctl" />
			</colgroup>
			<thead>
				<tr>
					<th>
						{hosts.length > 0 && (
							<Tooltip>
								<TooltipTrigger
									role="switch"
									aria-checked={allIntercepted ? true : anyIntercepted ? 'mixed' : false}
									aria-label={anyIntercepted ? 'Release all devices' : 'Intercept all devices'}
									className="sn-switch"
									onClick={() => send({ cmd: anyIntercepted ? 'release_all' : 'intercept_all' })}
								>
									<span />
								</TooltipTrigger>
								<TooltipContent>{anyIntercepted ? 'Release all' : 'Intercept all'}</TooltipContent>
							</Tooltip>
						)}
					</th>
					<Sort k="ip" label="Device" />
					<Sort k="name" label="MAC" />
					<Sort k="down" label="Down" right />
					<Sort k="up" label="Up" right />
					<Sort k="traffic" label="Traffic" />
					<Sort k="state" label="Status" />
					<th>Controls</th>
				</tr>
			</thead>
			<tbody>
				{sorted.map((d) => (
					<DeviceRow
						key={d.ip}
						device={d}
						stats={stats[d.ip]}
						history={history[d.ip]}
						role={roleOf(d, selfIp, gatewayIp)}
						send={send}
					/>
				))}
			</tbody>
		</table>
	)
}

function DeviceRow({
	device: d,
	stats,
	history,
	role,
	send,
}: {
	device: Device
	stats?: Stats
	history?: number[]
	role: Role
	send: (cmd: Command) => void
}) {
	const host = role === 'host'
	const origDown = d.throttle?.down_kbps?.toString() ?? ''
	const origUp = d.throttle?.up_kbps?.toString() ?? ''
	const [down, setDown] = useState(origDown)
	const [up, setUp] = useState(origUp)
	const [editing, setEditing] = useState(false)
	const [nick, setNick] = useState(d.nickname ?? '')

	useEffect(() => {
		setDown(origDown)
		setUp(origUp)
	}, [origDown, origUp])

	useEffect(() => {
		setNick(d.nickname ?? '')
	}, [d.nickname])

	const dirty = down.trim() !== origDown || up.trim() !== origUp
	const limited = d.throttle?.down_kbps != null || d.throttle?.up_kbps != null
	const name = nameOf(d)
	const tone = !host ? 'role' : d.cut ? 'cut' : limited ? 'limited' : d.intercepted ? 'on' : 'off'
	const status = {
		role: role === 'self' ? 'This machine' : 'Gateway',
		cut: 'Cut off',
		limited: 'Limited',
		on: 'Intercepted',
		off: 'Not intercepted',
	}[tone]

	const apply = () =>
		send({
			cmd: 'throttle',
			ip: d.ip,
			down_kbps: down.trim() === '' ? null : Math.max(0, Number(down)),
			up_kbps: up.trim() === '' ? null : Math.max(0, Number(up)),
		})

	const saveNick = () => {
		const trimmed = nick.trim()
		if (trimmed !== (d.nickname ?? '')) send({ cmd: 'set_nickname', mac: d.mac, nickname: trimmed === '' ? null : trimmed })
		setEditing(false)
	}

	const hasTotals = stats && (stats.down_total > 0 || stats.up_total > 0)

	return (
		<tr className="sn-row" data-tone={tone}>
			<td>
				{host && (
					<Tooltip>
						<TooltipTrigger
							role="switch"
							aria-checked={d.intercepted}
							aria-label={`Intercept ${name || d.ip}`}
							className="sn-switch"
							onClick={() => send(d.intercepted ? { cmd: 'release', ip: d.ip } : { cmd: 'intercept', ip: d.ip })}
						>
							<span />
						</TooltipTrigger>
						<TooltipContent>{d.intercepted ? 'Release' : 'Intercept'}</TooltipContent>
					</Tooltip>
				)}
			</td>
			<td>
				<span className="sn-ip">{d.ip}</span>
			</td>
			<td>
				<div className="sn-device">
					<div className="sn-device-text">
						{/* The gateway is identified by its role chip; it has no name to show or edit. */}
						{role === 'gateway' ? null : editing ? (
							<input
								className="sn-input sn-nick"
								value={nick}
								autoFocus
								aria-label="Nickname"
								placeholder={d.hostname || d.vendor || 'Nickname'}
								onChange={(e) => setNick(e.target.value)}
								onBlur={saveNick}
								onKeyDown={(e) => {
									if (e.key === 'Enter') saveNick()
									if (e.key === 'Escape') {
										setNick(d.nickname ?? '')
										setEditing(false)
									}
								}}
							/>
						) : (
							<div className="sn-name">
								<span className={name ? undefined : 'sn-unnamed'}>{name || 'Unknown device'}</span>
								{host && (
									<Tooltip>
										<TooltipTrigger className="sn-edit" aria-label="Rename" onClick={() => setEditing(true)}>
											<PencilIcon />
										</TooltipTrigger>
										<TooltipContent>Rename</TooltipContent>
									</Tooltip>
								)}
							</div>
						)}
						<div className="sn-addr" data-only={role === 'gateway' || undefined}>
							{d.mac}
						</div>
					</div>
				</div>
			</td>
			<td className="num">
				<span className="sn-rate">{stats ? fmtByteRate(stats.down_bps) : '—'}</span>
			</td>
			<td className="num">
				<span className="sn-rate">{stats ? fmtByteRate(stats.up_bps) : '—'}</span>
			</td>
			<td>
				{role === 'gateway' ? null : hasTotals ? (
					<Tooltip disableHoverablePopup>
						<TooltipTrigger render={<span className="sn-graph" />}>
							<Meter values={history ?? []} />
						</TooltipTrigger>
						<TooltipContent>
							<span className="grid grid-cols-[auto_auto] items-baseline gap-x-4 gap-y-0.5">
								<span className="col-span-2 mb-1.5 text-muted-foreground">since intercepted</span>
								<span>downloaded</span>
								<span className="mono justify-self-end tabular-nums">{fmtBytes(stats.down_total)}</span>
								<span>uploaded</span>
								<span className="mono justify-self-end tabular-nums">{fmtBytes(stats.up_total)}</span>
							</span>
						</TooltipContent>
					</Tooltip>
				) : (
					<span className="sn-graph">
						<Meter values={history ?? []} />
					</span>
				)}
			</td>
			<td>
				<span className="sn-chip" data-tone={tone}>
					{tone === 'cut' && <BanIcon aria-hidden />}
					{status}
				</span>
			</td>
			<td>
				{host ? (
					<div className="sn-ctl" data-disabled={!d.intercepted || undefined}>
						<Tooltip>
							<TooltipTrigger
								aria-label={d.cut ? 'Restore internet access' : 'Cut off internet access'}
								className="sn-btn sn-cut"
								data-on={d.cut || undefined}
								// aria-disabled rather than disabled: a disabled button gets no
								// pointer events, so it could never open its tooltip.
								aria-disabled={!d.intercepted || undefined}
								onClick={() => d.intercepted && send({ cmd: 'cut', ip: d.ip, enabled: !d.cut })}
							>
								{d.cut ? <RotateCcwIcon /> : <BanIcon />}
							</TooltipTrigger>
							<TooltipContent>{!d.intercepted ? 'Intercept this device first' : d.cut ? 'Restore' : 'Cut off'}</TooltipContent>
						</Tooltip>
						<label className="sn-limit">
							<ArrowDownIcon aria-hidden />
							<input
								className="sn-input"
								inputMode="numeric"
								aria-label="Download limit in kbps"
								placeholder="—"
								value={down}
								disabled={!d.intercepted}
								onChange={(e) => setDown(e.target.value.replace(/[^\d]/g, ''))}
								onKeyDown={(e) => e.key === 'Enter' && dirty && apply()}
							/>
						</label>
						<label className="sn-limit">
							<ArrowUpIcon aria-hidden />
							<input
								className="sn-input"
								inputMode="numeric"
								aria-label="Upload limit in kbps"
								placeholder="—"
								value={up}
								disabled={!d.intercepted}
								onChange={(e) => setUp(e.target.value.replace(/[^\d]/g, ''))}
								onKeyDown={(e) => e.key === 'Enter' && dirty && apply()}
							/>
						</label>
						<span className="sn-unit">kbps</span>
						{dirty ? (
							<Tooltip>
								<TooltipTrigger
									aria-label="Apply limit"
									className="sn-btn sn-apply sn-apply-go"
									disabled={!d.intercepted}
									onClick={apply}
								>
									<CheckIcon />
								</TooltipTrigger>
								<TooltipContent>Apply limit</TooltipContent>
							</Tooltip>
						) : limited ? (
							<Tooltip>
								<TooltipTrigger
									aria-label="Remove limit"
									className="sn-btn sn-apply"
									disabled={!d.intercepted}
									onClick={() => {
										setDown('')
										setUp('')
										send({ cmd: 'throttle', ip: d.ip, down_kbps: null, up_kbps: null })
									}}
								>
									<XIcon />
								</TooltipTrigger>
								<TooltipContent>Remove limit</TooltipContent>
							</Tooltip>
						) : (
							<span className="sn-apply" />
						)}
					</div>
				) : (
					<span className="sn-none">—</span>
				)}
			</td>
		</tr>
	)
}

function ipNum(ip: string): number {
	return ip.split('.').reduce((acc, oct) => acc * 256 + Number(oct), 0)
}
