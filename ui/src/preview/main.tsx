// Dev-only preview: the real App in a plain browser. Stubs the Tauri window
// API and stands a fake core in for the WebSocket, replaying synthetic devices.
// Open /preview.html (?theme=light|dark, ?state=offline|empty, ?prompt=star|support).
import type { Command, Device, Event } from '../lib/protocol'
import { MOCK_DEVICES, MOCK_GATEWAY, MOCK_SELF, mockSample } from './mock'

const params = new URLSearchParams(location.search)
const mode = params.get('state')

// ?prompt=star|support shows that support banner straight away: mark it due
// and skip the 20s launch delay.
const prompt = params.get('prompt')
if (prompt === 'star' || prompt === 'support') {
	const now = Date.now()
	localStorage.setItem(
		'selfishnet-support-prompts',
		JSON.stringify({
			star: { status: prompt === 'star' ? 'pending' : 'done', dueAt: now - 1 },
			support: { status: 'pending', dueAt: now - 1 },
		}),
	)
	const realTimeout = window.setTimeout.bind(window)
	;(window as any).setTimeout = (fn: TimerHandler, ms?: number, ...args: unknown[]) =>
		realTimeout(fn, ms === 20_000 ? 0 : ms, ...args)
}

;(window as any).__TAURI_INTERNALS__ = {
	metadata: { currentWindow: { label: 'main' }, currentWebview: { windowLabel: 'main', label: 'main' } },
	invoke: () => Promise.reject(new Error('no tauri in preview')),
	transformCallback: () => 0,
}

class FakeCore {
	static CONNECTING = 0
	static OPEN = 1
	static CLOSED = 3
	readyState = 0
	onopen?: () => void
	onmessage?: (m: { data: string }) => void
	onclose?: () => void
	onerror?: () => void
	private devices = new Map<string, Device>(MOCK_DEVICES.map((d) => [d.ip, { ...d }]))
	private t = 0
	private timer?: ReturnType<typeof setInterval>
	constructor() {
		setTimeout(() => {
			if (mode === 'offline') {
				this.onclose?.()
				return
			}
			this.readyState = 1
			this.onopen?.()
			this.emit({ event: 'hello', iface: 'enp5s0', gateway: MOCK_GATEWAY, self: MOCK_SELF })
			if (mode === 'empty') return
			this.devices.forEach((d) => this.emit({ event: 'device', device: d }))
			this.emit({ event: 'scan_done', count: this.devices.size })
			// Back-fill a minute of history, then tick once a second.
			for (let i = 0; i < 60; i++) this.tick()
			this.timer = setInterval(() => this.tick(), 1000)
		}, 30)
	}
	private emit(ev: Event) {
		this.onmessage?.({ data: JSON.stringify(ev) })
	}
	private totals = new Map<string, [number, number]>()
	private tick() {
		this.t++
		this.devices.forEach((d) => {
			if (d.ip === MOCK_GATEWAY.ip) return
			const active = d.ip === MOCK_SELF.ip || d.intercepted
			let [down, up] = active && !d.cut ? mockSample(d.ip, this.t) : [0, 0]
			if (d.ip === '192.168.1.64' && this.t < 22) [down, up] = [2_400_000, 90_000]
			if (d.throttle?.down_kbps != null) down = Math.min(down, d.throttle.down_kbps * 1000)
			if (d.throttle?.up_kbps != null) up = Math.min(up, d.throttle.up_kbps * 1000)
			const [td, tu] = this.totals.get(d.ip) ?? [0, 0]
			this.totals.set(d.ip, [td + down / 8, tu + up / 8])
			this.emit({ event: 'stats', ip: d.ip, down_bps: down, up_bps: up, down_total: td + down / 8, up_total: tu + up / 8 })
		})
	}
	send(raw: string) {
		const c = JSON.parse(raw) as Command
		const host = (d: Device) => d.ip !== MOCK_SELF.ip && d.ip !== MOCK_GATEWAY.ip
		const put = (d: Device) => {
			this.devices.set(d.ip, d)
			this.emit({ event: 'device_update', device: d })
		}
		const get = (ip: string) => this.devices.get(ip)!
		switch (c.cmd) {
			case 'intercept':
				return put({ ...get(c.ip), intercepted: true })
			case 'release':
				return put({ ...get(c.ip), intercepted: false, cut: false, throttle: undefined })
			case 'intercept_all':
				return this.devices.forEach((d) => host(d) && put({ ...d, intercepted: true }))
			case 'release_all':
				return this.devices.forEach((d) => host(d) && put({ ...d, intercepted: false, cut: false, throttle: undefined }))
			case 'cut':
				return put({ ...get(c.ip), cut: c.enabled })
			case 'throttle':
				return put({
					...get(c.ip),
					throttle: c.down_kbps == null && c.up_kbps == null ? undefined : { down_kbps: c.down_kbps, up_kbps: c.up_kbps },
				})
			case 'set_nickname':
				return this.devices.forEach((d) => d.mac === c.mac && put({ ...d, nickname: c.nickname ?? undefined }))
			case 'scan':
				this.emit({ event: 'scan_started' })
				setTimeout(() => this.emit({ event: 'scan_done', count: this.devices.size }), 1500)
		}
	}
	close() {
		clearInterval(this.timer)
	}
}
;(window as any).WebSocket = FakeCore

await import('../main')
