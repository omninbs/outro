import { createContext } from 'preact';
import type { ComponentChildren } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useState } from 'preact/hooks';

import { COPY, type Copy, type Locale } from './copy';

const STORAGE_KEY = 'outro.locale.v1';

type LocaleValue = {
	locale: Locale;
	set_locale: (next: Locale) => void;
};

const LOCALE_CONTEXT = createContext<LocaleValue>({ locale: 'zh-CN', set_locale: () => {} });

const is_locale = (value: string | null): value is Locale => value === 'zh-CN' || value === 'en';

// 首次打开跟浏览器走：中文浏览器用中文，其余用英文；存过的选择优先
function initial_locale(): Locale {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (is_locale(saved)) return saved;
	} catch {
		// 忽略
	}
	return navigator.language.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
}

// 语言状态：页面按它取文案，地址与文档语言也跟着它；存不上不影响这一轮浏览
export function LocaleProvider({ children }: { children: ComponentChildren }) {
	const [locale, set_locale] = useState<Locale>(initial_locale);

	useEffect(() => {
		document.documentElement.lang = locale;
		try {
			localStorage.setItem(STORAGE_KEY, locale);
		} catch {
			// 忽略
		}
	}, [locale]);

	const set = useCallback((next: Locale) => set_locale(next), []);
	const value = useMemo(() => ({ locale, set_locale: set }), [locale, set]);

	return <LOCALE_CONTEXT.Provider value={value}>{children}</LOCALE_CONTEXT.Provider>;
}

// 当前语言：切换语言那一行要知道自己在哪一档
export function use_locale() {
	return useContext(LOCALE_CONTEXT);
}

// 当前语言的界面文案：要什么只说一次，取的都是同一份
export function use_copy(): Copy {
	return COPY[useContext(LOCALE_CONTEXT).locale];
}

// 另一种语言：界面只有两种，切换就是翻到对面
export const other_locale = (locale: Locale): Locale => (locale === 'zh-CN' ? 'en' : 'zh-CN');

// 清掉语言选择：随其他存档一起回到首次打开的样子
export function clear_locale(): void {
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {
		// 忽略
	}
}
