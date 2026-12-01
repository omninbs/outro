import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clear_surveys, load_surveys, save_surveys } from '../src/lib/survey/archive';
import { BUILT_IN_SURVEYS } from '../src/surveys/_registry';

const KEY = 'outro.surveys.v2';
const store = new Map<string, string>();

// 存档边界：用一张内存表代替 localStorage，验证种子只铺一次
beforeEach(() => {
	store.clear();
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => store.get(key) ?? null,
		setItem: (key: string, value: string) => store.set(key, value),
		removeItem: (key: string) => store.delete(key),
	});
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('survey archive', () => {
	it('seeds the built-in surveys only when the key is absent', () => {
		expect(load_surveys()).toEqual(BUILT_IN_SURVEYS);

		store.set(KEY, '[]');
		expect(load_surveys()).toEqual([]);
	});

	it('brings back exactly what was saved, including an edited built-in and an empty list', () => {
		const edited = [{ ...BUILT_IN_SURVEYS[0], title: '改过的内置问卷' }];

		save_surveys(edited);
		expect(load_surveys()).toEqual(edited);

		save_surveys([]);
		expect(load_surveys()).toEqual([]);
	});

	it('reseeds built-in surveys after the archive is cleared', () => {
		store.set(KEY, '[]');

		clear_surveys();

		expect(load_surveys()).toEqual(BUILT_IN_SURVEYS);
	});
});
