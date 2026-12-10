// Synthetic household network for the dev preview. Values are made up.
import type { Device } from '../lib/protocol'

export const MOCK_SELF = { ip: '192.168.1.35', mac: '3c:7c:3f:1a:90:2e' }
export const MOCK_GATEWAY = { ip: '192.168.1.1', mac: '1c:5f:2b:d2:42:36' }

export const MOCK_DEVICES: Device[] = [
	{ ip: MOCK_GATEWAY.ip, mac: MOCK_GATEWAY.mac, vendor: 'TP-Link', intercepted: false, cut: false },
	{ ip: MOCK_SELF.ip, mac: MOCK_SELF.mac, hostname: 'desktop-arch', intercepted: false, cut: false },
	{ ip: '192.168.1.33', mac: 'a8:93:4a:74:0b:cd', hostname: 't-lap', vendor: 'Lenovo', intercepted: true, cut: false },
	{ ip: '192.168.1.41', mac: 'f4:7b:09:3e:11:a2', nickname: 'Living room TV', vendor: 'Samsung', intercepted: true, cut: false, throttle: { down_kbps: 4000, up_kbps: null } },
	{ ip: '192.168.1.59', mac: 'b0:9c:63:af:75:19', hostname: 'y-phone', vendor: 'Apple', intercepted: true, cut: false },
	{ ip: '192.168.1.64', mac: '08:10:93:29:6f:17', hostname: 'd-phone', vendor: 'Xiaomi', intercepted: true, cut: true },
	{ ip: '192.168.1.72', mac: '70:9e:29:c4:5d:08', nickname: 'PlayStation 5', vendor: 'Sony', intercepted: true, cut: false },
	{ ip: '192.168.1.88', mac: '24:0a:c4:8e:31:fb', vendor: 'Espressif', intercepted: false, cut: false },
]

/** Typical throughput per device, bits/s: [down, up]. */
const PROFILE: Record<string, [number, number]> = {
	'192.168.1.33': [380_000, 52_000],
	'192.168.1.41': [3_900_000, 64_000],
	'192.168.1.59': [18_800_000, 122_000],
	'192.168.1.64': [0, 0],
	'192.168.1.72': [7_400_000, 2_100_000],
	'192.168.1.35': [920_000, 140_000],
}

function rand(seed: number) {
	let s = seed
	return () => {
		s = (s * 16807) % 2147483647
		return (s - 1) / 2147483646
	}
}

const r = rand(7)

export function mockSample(ip: string, t: number): [number, number] {
	const p = PROFILE[ip]
	if (!p) return [0, 0]
	const wave = 0.55 + 0.45 * Math.sin(t / 7 + ip.length) + (r() - 0.5) * 0.6
	const burst = r() > 0.92 ? 1.8 : 1
	return [Math.max(0, p[0] * wave * burst), Math.max(0, p[1] * (0.6 + r() * 0.8))]
}

