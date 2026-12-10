import { shell } from '../lib/shell'
import { GITHUB_URL, KOFI_URL } from '../lib/links'
import { useSupportPrompt, type PromptId } from '../lib/useSupportPrompt'
import { GithubMark } from './GithubMark'
import kofiIcon from '../assets/kofi.webp'

const COPY: Record<PromptId, { title: string; body: string; cta: string; url: string }> = {
	star: {
		title: 'Enjoying SelfishNetwork?',
		body: 'A star on GitHub helps other people find it.',
		cta: 'Star on GitHub',
		url: GITHUB_URL,
	},
	support: {
		title: 'Support development',
		body: 'SelfishNetwork is free. If it’s useful to you, consider buying me a coffee.',
		cta: 'Support me',
		url: KOFI_URL,
	},
}

/**
 * Bottom-centre nudge asking for a GitHub star or a Ko-fi tip: a single strip
 * in the title bar's chrome tone, message on the left, actions on the right.
 */
export function SupportBanner() {
	const { active, accept, remindLater, decline } = useSupportPrompt()
	if (!active) return null
	const c = COPY[active]

	return (
		<div role="dialog" aria-labelledby="sn-nudge-title" aria-describedby="sn-nudge-body" className="sn-nudge">
			<span className="sn-nudge-icon" aria-hidden>
				{active === 'star' ? <GithubMark /> : <img src={kofiIcon} alt="" className="sn-kofi" />}
			</span>
			<div className="sn-nudge-text">
				<p id="sn-nudge-title" className="sn-nudge-title">
					{c.title}
				</p>
				<p id="sn-nudge-body" className="sn-nudge-body">
					{c.body}
				</p>
			</div>
			<div className="sn-nudge-actions">
				<button type="button" className="sn-btn sn-nudge-quiet" onClick={decline}>
					No thanks
				</button>
				<button type="button" className="sn-btn" onClick={remindLater}>
					Remind me later
				</button>
				<button
					type="button"
					className="sn-btn sn-btn-primary"
					onClick={() => {
						shell.openExternal(c.url)
						accept()
					}}
				>
					{c.cta}
				</button>
			</div>
		</div>
	)
}
