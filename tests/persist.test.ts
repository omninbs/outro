import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clear_card, parse_card } from '../src/lib/persist';

const store = new Map<string, string>();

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

describe('parse_card', () => {
	it('reads the current shape', () => {
		const raw = JSON.stringify({
			title: '标题',
			meta: [{ id: 'm1', label: '名称', value: '值' }],
			blocks: [{ id: 'b1', label: '小标题', text: '正文' }],
			footer_text: '署名',
		});

		expect(parse_card(raw)).toEqual({
			title: '标题',
			meta: [{ id: 'm1', label: '名称', value: '值' }],
			blocks: [{ id: 'b1', label: '小标题', text: '正文' }],
			footer_text: '署名',
		});
	});

	it('still reads the footer of an archive that spells the key in camelCase', () => {
		expect(parse_card(JSON.stringify({ footerText: '署名' })).footer_text).toBe('署名');
	});

	it('reads the fields of an old archive as metadata', () => {
		const card = parse_card(JSON.stringify({ fields: [{ id: 'm1', label: '名称', value: '值' }] }));

		expect(card.meta).toEqual([{ id: 'm1', label: '名称', value: '值' }]);
	});

	it('reads the notice of an old archive as one text block', () => {
		const card = parse_card(JSON.stringify({ notice: '正文', noticeLabel: '声明' }));

		expect(card.blocks).toEqual([{ id: expect.any(String), label: '声明', text: '正文' }]);
	});

	it('drops rows whose shape does not match', () => {
		const raw = JSON.stringify({ meta: [null, '名称', 7, { label: '名称', value: '值' }], blocks: [null] });
		const card = parse_card(raw);

		expect(card.meta).toHaveLength(1);
		expect(card.meta[0].value).toBe('值');
		expect(card.blocks).toEqual([]);
	});

	it('fills missing fields with empty strings and a new id, never passing undefined into rendering', () => {
		const card = parse_card(JSON.stringify({ meta: [{}] }));

		expect(card.meta[0].label).toBe('');
		expect(card.meta[0].value).toBe('');
		expect(card.meta[0].id).toMatch(/^m/);
	});

	it('gives empty content, not undefined, when a whole block has missing fields', () => {
		expect(parse_card('{}')).toEqual({ title: '', meta: [], blocks: [], footer_text: '' });
	});

	it('reads an archive whose top level is not an object as empty too', () => {
		const empty = { title: '', meta: [], blocks: [], footer_text: '' };

		expect(parse_card('null')).toEqual(empty);
		expect(parse_card('7')).toEqual(empty);
		expect(parse_card('"标题"')).toEqual(empty);
	});
});

describe('clear_card', () => {
	it('removes the current and legacy card keys, leaving unrelated data alone', () => {
		for (const key of ['outro.card.v2', 'outro.card.v1', 'colophon.card.v2', 'colophon.card.v1']) {
			store.set(key, '{}');
		}
		store.set('other', 'keep');

		clear_card();

		expect([...store.keys()]).toEqual(['other']);
	});
});
