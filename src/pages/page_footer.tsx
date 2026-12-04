import { COPY } from '../lib/copy';
import { FOOTER_MIN_HEIGHT, footer_container, type PageWidth } from '../lib/layout';
import { clear_card } from '../lib/persist';
import { clear_surveys } from '../lib/survey/archive';
import { clear_draft } from '../lib/survey/draft';
import { SURVEYS_ROUTE } from '../lib/survey/routes';
import { LinkList, SUB_TEXT, HEADING } from '../components/ui';
import type { ListItem } from '../components/ui';

// 页脚「链接」里那两条外链：仓库，以及投稿问卷视图的建 issue 页面
const REPO_URL = 'https://github.com/omninbs/outro';
const ISSUES_URL = `${REPO_URL}/issues/new`;

// 删除本应用自己的存档，清掉地址后重新加载，让首次初始化重新铺默认数据
function delete_data() {
	clear_card();
	clear_surveys();
	clear_draft();
	window.location.replace(window.location.pathname + window.location.search);
}

// 页脚可用的行：页面只说它有哪几行，每行是什么只在这里定义
export type FooterLine = 'back' | 'manage' | 'source' | 'contribute' | 'delete';

// 行表：导航带目标，危险动作带确认语
const FOOTER_LINES: Record<FooterLine, ListItem> = {
	back: { text: COPY.action.back_home, href: '#' },
	manage: { text: COPY.action.manage_surveys, href: `#${SURVEYS_ROUTE}` },
	source: { text: COPY.action.source, href: REPO_URL, external: true },
	contribute: { text: COPY.action.contribute, href: ISSUES_URL, external: true },
	delete: {
		text: COPY.action.delete_data,
		confirm_label: COPY.action.confirm_delete_data,
		on_click: delete_data,
	},
};

// 页脚：由 PageShell 统一挂的固定件，宽度跟随所在页面；两栏只在放得下时才并排
export function PageFooter({ width, lines }: { width: PageWidth; lines: readonly FooterLine[] }) {
	return (
		<footer class="mt-auto border-t border-ctp-surface0 bg-ctp-mantle">
			<div
				class={`${footer_container(width)} ${FOOTER_MIN_HEIGHT} flex flex-col gap-8 pt-12 pb-6 narrow:px-inset wide:flex-row wide:items-start wide:justify-between`}
			>
				<div class="flex flex-col gap-2 wide:flex-[7]">
					<h2 class={HEADING}>{COPY.brand}</h2>
					<p class={SUB_TEXT}>{COPY.tagline}</p>
				</div>

				<nav class="wide:flex-[5]">
					<LinkList items={lines.map((line) => FOOTER_LINES[line])} />
				</nav>
			</div>
		</footer>
	);
}
