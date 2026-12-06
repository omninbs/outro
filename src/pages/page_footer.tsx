import { LOCALE_NAMES, type Copy, type Locale } from '../lib/copy';
import { FOOTER_MIN_HEIGHT, footer_container, type PageWidth } from '../lib/layout';
import { clear_locale, other_locale, use_copy, use_locale } from '../lib/locale';
import { clear_card } from '../lib/persist';
import { clear_surveys } from '../lib/survey/archive';
import { clear_draft } from '../lib/survey/draft';
import { SURVEYS_ROUTE } from '../lib/survey/routes';
import { LinkList, SUB_TEXT, HEADING } from '../components/ui';
import type { ListItem } from '../components/ui';

// 页脚「链接」里那两条外链：仓库，以及投稿问卷视图的建 issue 页面
const REPO_URL = 'https://github.com/omninbs/outro';
const ISSUES_URL = `${REPO_URL}/issues/new`;

// 删除本应用自己的存档，清掉语言选择与地址后重新加载，让首次初始化重新铺默认数据
function delete_data() {
	clear_card();
	clear_surveys();
	clear_draft();
	clear_locale();
	window.location.replace(window.location.pathname + window.location.search);
}

// 页脚可用的行：页面只说它有哪几行，每行是什么只在这里定义
export type FooterLine = 'back' | 'manage' | 'source' | 'contribute' | 'delete' | 'lang';

// 行表：导航带目标，危险动作带确认语，切换语言那行写的是另一种语言的名字
function footer_lines(
	copy: Copy,
	locale: Locale,
	set_locale: (next: Locale) => void,
): Record<FooterLine, ListItem> {
	const other = other_locale(locale);

	return {
		back: { text: copy.action.back_home, href: '#' },
		manage: { text: copy.action.manage_surveys, href: `#${SURVEYS_ROUTE}` },
		source: { text: copy.action.source, href: REPO_URL, external: true },
		contribute: { text: copy.action.contribute, href: ISSUES_URL, external: true },
		delete: {
			text: copy.action.delete_data,
			confirm_label: copy.action.confirm_delete_data,
			confirm_hint: copy.action.confirming,
			on_click: delete_data,
		},
		lang: { text: LOCALE_NAMES[other], on_click: () => set_locale(other) },
	};
}

// 页脚：由 PageShell 统一挂的固定件，宽度跟随所在页面；两栏只在放得下时才并排
export function PageFooter({ width, lines }: { width: PageWidth; lines: readonly FooterLine[] }) {
	const copy = use_copy();
	const { locale, set_locale } = use_locale();
	const rows = footer_lines(copy, locale, set_locale);
	// 行序归页面，但危险行永远在最下方：这条不变量归页脚
	const ordered = [
		...lines.filter((line) => line !== 'delete'),
		...lines.filter((line) => line === 'delete'),
	];

	return (
		<footer class="mt-auto border-t border-ctp-surface0 bg-ctp-mantle">
			<div
				class={`${footer_container(width)} ${FOOTER_MIN_HEIGHT} flex flex-col gap-8 pt-12 pb-6 narrow:px-inset wide:flex-row wide:items-start wide:justify-between`}
			>
				<div class="flex flex-col gap-2 wide:flex-[7]">
					<h2 class={HEADING}>{copy.brand}</h2>
					<p class={SUB_TEXT}>{copy.tagline}</p>
				</div>

				<nav class="wide:flex-[5]">
					<LinkList items={ordered.map((line) => rows[line])} />
				</nav>
			</div>
		</footer>
	);
}
