import { parse_surveys } from './catalog';
import type { Survey } from './types';

const STORAGE_KEY = 'outro.survey.draft.v2';

// 草稿要活过刷新和浏览器中断；只有保存或明确返回列表才清掉
export function load_draft(id: string): Survey | null {
	try {
		// 兼容上一版留在 sessionStorage 里的草稿
		const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
		if (raw === null) return null;

		const parsed: unknown = JSON.parse(raw);
		if (!parsed || typeof parsed !== 'object') return null;
		const envelope = parsed as { id?: unknown; survey?: unknown };
		if (envelope.id !== id) return null;

		const [survey] = parse_surveys(JSON.stringify([envelope.survey]));
		return survey ?? null;
	} catch {
		return null;
	}
}

// 每次改动都写一遍：自动保存只写草稿，不污染目录
export function save_draft(id: string, survey: Survey): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ id, survey }));
		sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// 忽略
	}
}

// 保存或放弃时清掉，下一次新建从空白开始
export function clear_draft(): void {
	try {
		localStorage.removeItem(STORAGE_KEY);
		sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// 忽略
	}
}
