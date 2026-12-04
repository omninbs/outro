import type { ComponentChildren } from 'preact';

// 一组同级动作：中档以上横排贴左，窄档叠成一列各占一行，按钮的盒子不跟着变
const LAYOUT = 'flex gap-2 narrow:flex-col narrow:px-inset';

export function ActionGroup({ children }: { children: ComponentChildren }) {
	return <div class={`${LAYOUT} items-center narrow:items-stretch`}>{children}</div>;
}
