import { COPY } from '../lib/copy';
import { FOOTER_MIN_HEIGHT, footer_container, type PageWidth } from '../lib/layout';
import { LinkList, SUB_TEXT, HEADING } from '../components/ui';

// 页脚「链接」里那两条外链：仓库，以及投稿问卷视图的建 issue 页面
const REPO_URL = 'https://github.com/omninbs/outro';
const ISSUES_URL = `${REPO_URL}/issues/new`;

// 页脚：由 PageShell 统一挂的固定件，宽度跟随所在页面；两栏只在放得下时才并排
export function PageFooter({ width }: { width: PageWidth }) {
	// 「返回主页」在应用内跳，其余是外链
	const links = [
		{ text: COPY.action.back_home, href: '#' },
		{ text: COPY.action.source, href: REPO_URL, external: true },
		{ text: COPY.action.contribute, href: ISSUES_URL, external: true },
	];

	return (
		<footer class="mt-auto border-t border-ctp-surface0 bg-ctp-mantle">
			<div
				class={`${footer_container(width)} ${FOOTER_MIN_HEIGHT} flex flex-col gap-8 pt-12 pb-6 narrow:px-inset wide:flex-row wide:items-start wide:justify-between`}
			>
				<div class="flex flex-col gap-2 wide:flex-[7]">
					<h2 class={HEADING}>{COPY.brand}</h2>
					<p class={SUB_TEXT}>{COPY.tagline}</p>
				</div>

				<nav class="flex flex-col gap-2 wide:flex-[5]">
					<h2 class={HEADING}>{COPY.section.links}</h2>
					<LinkList items={links} />
				</nav>
			</div>
		</footer>
	);
}
