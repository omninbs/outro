import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';

import { Field, FADE, FOCUS, FOCUS_WITHIN, IconButton, HOVER, TextArea, TextInput } from '../ui';

// 选项的值与显示名分开：答题预设直接用文字，题型这类控件用 id 当值
type ChoiceOption = { value: string; label: string };

// 选中外观：横排的词、竖排的段落与题型共用一套
const tone = (active: boolean) =>
	active
		? 'border-ctp-mauve bg-ctp-mauve/10 text-ctp-text'
		: 'border-ctp-surface1 text-ctp-subtext0 press:text-ctp-text';

// 词级预设横排：单选的取值都是词，一列扫过去就看完
const PILL = `select-none rounded-md border px-3 py-1.5 text-base ${FOCUS_WITHIN} ${HOVER}`;

// 段落级预设整宽竖排：照多行框排，换行也照原样排出来
const BLOCK =
	'w-full select-none rounded-md border px-3 py-3 text-left text-base leading-relaxed whitespace-pre-wrap ' +
	`${FOCUS_WITHIN} ${HOVER}`;

// 「自定义」不是一条预设，是另一种输入形态，长相上要跟预设分得开
const CUSTOM =
	'rounded-md border border-dashed border-ctp-surface1 text-base text-ctp-subtext0 ' +
	`${HOVER} ${FOCUS} ` +
	'press:border-ctp-mauve press:text-ctp-mauve';

// 一组选项的两个状态：默认可自定义，关掉时只留下预设，仍复用同一套选项与焦点样式
export function ChoiceInput({
	label,
	options = [],
	value,
	on_change,
	long,
	customizable = true,
	placeholder,
	copy,
}: {
	label: string;
	options?: readonly ChoiceOption[];
	value: string;
	on_change: (value: string) => void;
	// 长答用多行框，预设也竖排成整宽
	long?: boolean;
	// 可自定义的选项多一颗「自定义」；默认允许
	customizable?: boolean;
	placeholder?: string;
	// 自定义形态那几颗字的说法
	copy: { custom: string; write_own: string; revert: string };
}) {
	// 空白选项只是编辑中的空行，不该变成一颗没有字的选项
	const presets = options.filter((option) => option.value.trim() !== '');
	const [custom, set_custom] = useState(
		() => customizable && value !== '' && !presets.some((option) => option.value === value),
	);
	// 叉掉时放回的那一项：× 是撤销，不是清空
	const [revert_to, set_revert_to] = useState('');
	// 同一页可以有多组单选，每组各自互斥、互不串组
	const name = useId();

	const show_custom = customizable && custom;
	const custom_box = useRef<HTMLDivElement>(null);
	const custom_button = useRef<HTMLButtonElement>(null);
	const was_custom = useRef(show_custom);
	const return_focus = useRef(false);

	// 进出自定义形态时焦点跟着走，免得控件换了一块、键盘焦点掉到页首
	useEffect(() => {
		if (show_custom && !was_custom.current) {
			custom_box.current?.querySelector<HTMLElement>('input, textarea')?.focus();
		} else if (!show_custom && was_custom.current && return_focus.current) {
			custom_button.current?.focus();
		}
		return_focus.current = false;
		was_custom.current = show_custom;
	}, [show_custom]);

	// 当前题的框：形态跟着答案的形状走
	const answer_box = (hint: string | undefined, action?: ComponentChildren) =>
		long ? (
			<TextArea value={value} on_input={on_change} placeholder={hint} action={action} />
		) : (
			<TextInput value={value} on_input={on_change} placeholder={hint} action={action} />
		);

	if (presets.length === 0) {
		return <Field label={label}>{answer_box(placeholder)}</Field>;
	}

	return (
		// 一排预设是「一组选项」而非一个控件，标签只该包一个控件；
		// 窄屏贴边的卡片不提供横向留白，这一栏自己带一次以对齐题面
		<Field label={label} group={!show_custom}>
			{show_custom ? (
				<div ref={custom_box}>
					{answer_box(
						copy.write_own,
						<IconButton
							label={copy.revert}
							on_click={() => {
								return_focus.current = true;
								on_change(revert_to);
								set_custom(false);
							}}
						/>,
					)}
				</div>
			) : (
				<div class={`flex gap-2 narrow:px-inset ${FADE} ${long ? 'flex-col' : 'flex-wrap'}`}>
					{presets.map((option) => {
						const active = value === option.value;
						return (
							<label
								key={option.value}
								onClick={() => {
									// 可自定义的题再点一次已选项就是取消；题型必须始终有一个值
									if (active && customizable) on_change('');
								}}
								class={`${long ? BLOCK : PILL} ${tone(active)}`}
							>
								<input
									type="radio"
									name={name}
									value={option.value}
									checked={active}
									onChange={() => on_change(option.value)}
									onKeyDown={(event) => {
										if (event.key !== ' ' && event.key !== 'Enter') return;
										if (!active) {
											if (event.key === 'Enter') {
												event.preventDefault();
												on_change(option.value);
											}
											return;
										}
										if (!customizable) return;
										event.preventDefault();
										on_change('');
									}}
									class="sr-only"
								/>
								{option.label}
							</label>
						);
					})}
					{customizable && (
						<button
							ref={custom_button}
							type="button"
							onClick={() => {
								set_revert_to(value);
								set_custom(true);
							}}
							class={`${CUSTOM} ${long ? 'w-full px-3 py-2' : 'px-3 py-1.5'}`}
						>
							{copy.custom}
						</button>
					)}
				</div>
			)}
		</Field>
	);
}
