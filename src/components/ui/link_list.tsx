import type { ComponentChildren } from 'preact';

import { use_confirm } from './confirm';
import { FOCUS, HOVER } from './tokens';

// 一条链接：文案 + 目标，外链多一个 external（开新标签页）
export type LinkItem = {
	text: string;
	href: string;
	external?: boolean;
};

// 一条动作用列表里的同一行：确认态才有第二句话
export type ActionItem = {
	text: string;
	confirm_label: string;
	confirm_hint: string;
	on_click: () => void;
};

// 一条按下即生效的动作：不翻确认态，长相与链接同一行
export type PressItem = {
	text: string;
	on_click: () => void;
};

export type ListItem = LinkItem | ActionItem | PressItem;

// 链接那一行的长相：整行可点、竖排紧挨，按下只加下划线、不填底色；颜色归各自的词
const LINK_ROW = 'block w-full py-2 text-left press:underline decoration-[0.1em] underline-offset-[0.25em]';

// 链接清单：语义是 nav > ul > li > a，悬停只变文字色加下划线
export function LinkList({ items }: { items: readonly ListItem[] }) {
	const rows = items.map((item) => (
		<li key={item.text}>
			{'href' in item ? (
				<a
					href={item.href}
					target={item.external ? '_blank' : undefined}
					rel={item.external ? 'noreferrer' : undefined}
					class={`${LINK_ROW} text-ctp-subtext0 press:text-ctp-blue ${HOVER} ${FOCUS}`}
				>
					{item.text}
				</a>
			) : 'confirm_label' in item ? (
				<ConfirmLink
					confirm_label={item.confirm_label}
					confirm_hint={item.confirm_hint}
					on_confirm={item.on_click}
				>
					{item.text}
				</ConfirmLink>
			) : (
				<PressLink on_click={item.on_click}>{item.text}</PressLink>
			)}
		</li>
	));

	return <ul>{rows}</ul>;
}

// 即刻生效的动作：与链接同排同节奏，颜色也一样，因为它不是危险动作
function PressLink({ children, on_click }: { children: ComponentChildren; on_click: () => void }) {
	return (
		<button
			type="button"
			onClick={on_click}
			class={`${LINK_ROW} text-ctp-subtext0 press:text-ctp-blue ${HOVER} ${FOCUS}`}
		>
			{children}
		</button>
	);
}

// 危险动作：与链接同排同节奏，红字，点两下才执行
export function ConfirmLink({
	children,
	confirm_label,
	confirm_hint,
	on_confirm,
}: {
	children: ComponentChildren;
	confirm_label: ComponentChildren;
	// 确认态里替屏幕阅读器说清还要再按一下
	confirm_hint: string;
	on_confirm: () => void;
}) {
	const { confirming, trigger, reset } = use_confirm(on_confirm);

	return (
		<button
			type="button"
			onClick={trigger}
			onBlur={reset}
			class={`${LINK_ROW} text-ctp-red ${HOVER} ${FOCUS}`}
		>
			{confirming ? confirm_label : children}
			<span role="status" class="sr-only">
				{confirming ? confirm_hint : ''}
			</span>
		</button>
	);
}
