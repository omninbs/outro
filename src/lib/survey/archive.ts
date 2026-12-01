import { BUILT_IN_SURVEYS } from '../../surveys/_registry';
import { parse_surveys } from './catalog';
import type { Survey } from './types';

const STORAGE_KEY = 'outro.surveys.v2';

// 读存档：键不存在才是第一次打开，这时铺内置问卷；键存在（包括空数组）就完全按存档来，删除不会复活
export function load_surveys(): Survey[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw === null ? structuredClone(BUILT_IN_SURVEYS) : parse_surveys(raw);
	} catch {
		return structuredClone(BUILT_IN_SURVEYS);
	}
}

// 写存档：存不上也不影响这一轮编辑
export function save_surveys(surveys: Survey[]): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(surveys));
	} catch {
		// 忽略
	}
}

// 删掉问卷存档：重新加载时会像首次打开一样铺回内置问卷
export function clear_surveys(): void {
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {
		// 忽略
	}
}
