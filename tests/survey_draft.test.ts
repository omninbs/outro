import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clear_draft, load_draft, save_draft } from '../src/lib/survey/draft';
import type { Survey } from '../src/lib/survey/types';

const KEY = 'outro.survey.draft.v2';
const local = new Map<string, string>();
const session = new Map<string, string>();

const survey: Survey = {
	id: 'survey-1',
	title: '草稿',
	description: '',
	questions: [],
};

const memory = (store: Map<string, string>) => ({
	getItem: (key: string) => store.get(key) ?? null,
	setItem: (key: string, value: string) => store.set(key, value),
	removeItem: (key: string) => store.delete(key),
});

// 草稿边界：用内存表代替浏览器的本地存储，验证自动保存与旧草稿接续
beforeEach(() => {
	local.clear();
	session.clear();
	vi.stubGlobal('localStorage', memory(local));
	vi.stubGlobal('sessionStorage', memory(session));
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('survey draft', () => {
	it('round-trips the current draft and clears it', () => {
		save_draft('new', survey);

		expect(load_draft('new')).toEqual(survey);
		expect(session.size).toBe(0);

		clear_draft();
		expect(load_draft('new')).toBeNull();
	});

	it('reads a draft left in sessionStorage by the previous build', () => {
		session.set(KEY, JSON.stringify({ id: 'old', survey }));

		expect(load_draft('old')).toEqual(survey);
	});

	it('ignores a draft for another editor or broken data', () => {
		save_draft('a', survey);
		expect(load_draft('b')).toBeNull();

		local.set(KEY, '{');
		expect(load_draft('a')).toBeNull();
	});
});
