import { useEffect } from 'preact/hooks';

// 导航与激活键：文字框里的这些键仍是输入，不能把焦点环切成键盘态
const NAVIGATION_KEYS = new Set([
	'Tab',
	'Enter',
	' ',
	'ArrowUp',
	'ArrowDown',
	'ArrowLeft',
	'ArrowRight',
	'Home',
	'End',
	'PageUp',
	'PageDown',
]);

// 指针焦点与键盘焦点要分开：原生 :focus-visible 对文字框在鼠标点入时也为真
const is_text_entry = (target: EventTarget | null) =>
	target instanceof HTMLTextAreaElement ||
	(target instanceof HTMLInputElement &&
		!['radio', 'checkbox', 'button', 'submit', 'reset'].includes(target.type));

// 全站唯一的输入模态：html 上的 data-keyboard 是样式唯一开关，指针按下就清掉
export function use_keyboard_modality() {
	useEffect(() => {
		const root = document.documentElement;

		const on_key_down = (event: KeyboardEvent) => {
			if (event.key === 'Tab') {
				root.dataset.keyboard = 'true';
				return;
			}
			if (!NAVIGATION_KEYS.has(event.key) || is_text_entry(event.target)) return;
			root.dataset.keyboard = 'true';
		};
		const on_pointer_down = () => {
			delete root.dataset.keyboard;
		};

		window.addEventListener('keydown', on_key_down, true);
		window.addEventListener('pointerdown', on_pointer_down, true);

		return () => {
			window.removeEventListener('keydown', on_key_down, true);
			window.removeEventListener('pointerdown', on_pointer_down, true);
			delete root.dataset.keyboard;
		};
	}, []);
}
