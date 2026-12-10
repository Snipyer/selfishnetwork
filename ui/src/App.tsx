import {
	ArrowUpCircleIcon,
	MinusIcon,
	MoonIcon,
	OctagonAlertIcon,
	RadarIcon,
	SquareIcon,
	SunIcon,
	TriangleAlertIcon,
	XIcon,
} from 'lucide-react'
import { useCore } from './lib/useCore'
import { useTheme } from './lib/useTheme'
import { useUpdateCheck } from './lib/useUpdateCheck'
import { shell, CORE_URL } from './lib/shell'
import { DeviceTable } from './components/DeviceTable'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/ui/tooltip'
import { Toaster } from './components/ui/sonner'
import { SupportBanner } from './components/SupportBanner'
import { GithubMark } from './components/GithubMark'
import { GITHUB_URL, KOFI_URL } from './lib/links'
import appIcon from './assets/app-icon.png'
import kofiIcon from './assets/kofi.webp'

export default function App() {
	const { state, send } = useCore()
	const { theme, toggleTheme } = useTheme()
	const { latestVersion, releaseUrl } = useUpdateCheck()
	const hosts = state.devices.filter((d) => d.ip !== state.self?.ip && d.ip !== state.gateway?.ip)

	return (
		<TooltipProvider>
			<div className="sn">
				<header className="sn-titlebar" data-tauri-drag-region>
					<div className="sn-tb-side">
						<Tooltip>
							<TooltipTrigger aria-label="Star us on GitHub" className="sn-tb-star" onClick={() => shell.openExternal(GITHUB_URL)}>
								<GithubMark />
								<span>Star</span>
							</TooltipTrigger>
							<TooltipContent side="bottom">Star us on GitHub</TooltipContent>
						</Tooltip>
						<Tooltip>
							<TooltipTrigger aria-label="Support the dev" className="sn-tb-icon" onClick={() => shell.openExternal(KOFI_URL)}>
								<img src={kofiIcon} alt="" className="sn-kofi" />
							</TooltipTrigger>
							<TooltipContent side="bottom">Support the dev</TooltipContent>
						</Tooltip>
					</div>
					<div className="sn-tb-title" data-tauri-drag-region>
						<img src={appIcon} alt="" />
						<span>SelfishNetwork</span>
					</div>
					<div className="sn-tb-side sn-tb-end">
						{latestVersion && (
							<button
								type="button"
								className="sn-update"
								title={`Version ${latestVersion} is available. Open the release page`}
								onClick={() => shell.openExternal(releaseUrl)}
							>
								<ArrowUpCircleIcon />
								<span>Update to {latestVersion.replace(/^v/i, '')}</span>
							</button>
						)}
						<div className="sn-winctl">
							<button type="button" aria-label="Minimize" onClick={() => shell.minimize()}>
								<MinusIcon />
							</button>
							<button type="button" aria-label="Maximize" onClick={() => shell.maximize()}>
								<SquareIcon />
							</button>
							<button type="button" aria-label="Close" className="sn-close" onClick={() => shell.close()}>
								<XIcon />
							</button>
						</div>
					</div>
				</header>

				<div className="sn-toolbar">
					<button
						type="button"
						className="sn-btn sn-btn-primary"
						disabled={!state.connected || state.scanning}
						onClick={() => send({ cmd: 'scan' })}
					>
						<RadarIcon className={state.scanning ? 'sn-spin' : undefined} />
						{state.scanning ? 'Scanning…' : 'Scan network'}
					</button>
					<div className="sn-status" data-ok={state.connected || undefined}>
						<span className="sn-dot" />
						{state.connected ? 'Connected' : 'Core offline'}
					</div>
					{state.iface && (
						<dl className="sn-net">
							<div>
								<dt>Interface</dt>
								<dd>{state.iface}</dd>
							</div>
							<div>
								<dt>This machine</dt>
								<dd>{state.self?.ip ?? '—'}</dd>
							</div>
							<div>
								<dt>Gateway</dt>
								<dd>{state.gateway?.ip ?? '—'}</dd>
							</div>
							<div>
								<dt>Devices</dt>
								<dd>{hosts.length}</dd>
							</div>
						</dl>
					)}
					<div className="sn-grow" />
					<Tooltip>
						<TooltipTrigger
							className="sn-icon-btn"
							aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
							onClick={toggleTheme}
						>
							{theme === 'dark' ? <SunIcon /> : <MoonIcon />}
						</TooltipTrigger>
						<TooltipContent side="bottom">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</TooltipContent>
					</Tooltip>
				</div>

				<main className="sn-main">
					{!state.connected && (
						<div className="sn-alert" role="alert">
							<TriangleAlertIcon aria-hidden />
							<div>
								<p className="sn-alert-title">Can&rsquo;t reach the core</p>
								<p>
									Nothing is answering at <code>{CORE_URL}</code>.{' '}
									{import.meta.env.DEV && (
										<>
											Start it with <code>./scripts/setcap-core.sh &amp;&amp; selfishnet-core</code>.{' '}
										</>
									)}
									Retrying…
								</p>
							</div>
						</div>
					)}
					{state.lastError && (
						<div className="sn-alert" data-tone="error" role="alert">
							<OctagonAlertIcon aria-hidden />
							<p>{state.lastError}</p>
						</div>
					)}

					<DeviceTable
						devices={state.devices}
						stats={state.stats}
						history={state.history}
						selfIp={state.self?.ip}
						gatewayIp={state.gateway?.ip}
						send={send}
					/>
					{state.devices.length > 0 && <p className="sn-foot">Only control networks you own or are allowed to manage.</p>}
				</main>
				<SupportBanner />
				<Toaster theme={theme} position="bottom-right" />
			</div>
		</TooltipProvider>
	)
}
