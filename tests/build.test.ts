import { describe, expect, it } from 'vitest';

import { DEFAULT_CARD } from '../src/lib/config';
import { FOOTER_QUESTION_ID, TITLE_QUESTION_ID } from '../src/lib/survey/fixed';
import { answer_slots, apply_answers, read_answers } from '../src/lib/survey/build';
import type { Question, Survey } from '../src/lib/survey/types';

// 一份问卷式视图：固定题自带，单测只关心自定义题目与搬运方式
const survey_of = (questions: Question[] = []): Survey => ({
	id: 'test',
	title: '测试',
	description: '',
	questions,
});

const q = (question: Partial<Question> & { id: string }): Question => ({
	label: question.id,
	into: 'meta',
	...question,
});

const fixed = { [TITLE_QUESTION_ID]: '标题', [FOOTER_QUESTION_ID]: '署名' };

describe('answer_slots', () => {
	it('always writes the fixed title and footer, even without custom questions', () => {
		expect(answer_slots(survey_of(), fixed)).toEqual({
			title: '标题',
			footer_text: '署名',
			meta: [],
			blocks: [],
		});
	});

	it('moves custom answers to metadata and text blocks by their type', () => {
		const survey = survey_of([
			q({ id: 'a', into: 'meta', label: '作者' }),
			q({ id: 'n', into: 'block', label: '说明' }),
		]);

		expect(answer_slots(survey, { ...fixed, a: '我', n: '正文' })).toEqual({
			title: '标题',
			footer_text: '署名',
			meta: [{ id: 'm-a', label: '作者', value: '我' }],
			blocks: [{ id: 'b-n', label: '说明', text: '正文' }],
		});
	});

	it('writes an empty fixed title and footer as empty strings, which is "this section stays empty"', () => {
		expect(answer_slots(survey_of(), { [TITLE_QUESTION_ID]: '   ', [FOOTER_QUESTION_ID]: '' })).toEqual({
			title: '',
			footer_text: '',
			meta: [],
			blocks: [],
		});
	});

	it('drops empty metadata and text blocks entirely, leaving no empty label for unanswered questions', () => {
		const survey = survey_of([q({ id: 'a', into: 'meta' }), q({ id: 'n', into: 'block' })]);

		expect(answer_slots(survey, { ...fixed, a: '', n: '   ' })).toEqual({
			title: '标题',
			footer_text: '署名',
			meta: [],
			blocks: [],
		});
	});
});

describe('read_answers', () => {
	const card = {
		title: '当前标题',
		meta: [{ id: 'm-a', label: '作者', value: '我' }],
		blocks: [{ id: 'b-n', label: '说明', text: '正文' }],
		footer_text: '当前署名',
	};
	const survey = survey_of([q({ id: 'a', into: 'meta' }), q({ id: 'n', into: 'block' })]);

	it('reads the fixed title and footer plus every custom answer from the current card', () => {
		expect(read_answers(survey, card)).toEqual({
			[TITLE_QUESTION_ID]: '当前标题',
			[FOOTER_QUESTION_ID]: '当前署名',
			a: '我',
			n: '正文',
		});
	});

	it('leaves a custom question empty when the card has no slot for it', () => {
		const asked = survey_of([q({ id: 'missing', into: 'meta' })]);

		expect(read_answers(asked, card)).toEqual({
			[TITLE_QUESTION_ID]: '当前标题',
			[FOOTER_QUESTION_ID]: '当前署名',
			missing: '',
		});
	});
});

describe('apply_answers', () => {
	it('writes the fixed title and footer plus the custom destinations', () => {
		const card = apply_answers(
			survey_of([q({ id: 'a', into: 'meta', label: '作者' })]),
			{ [TITLE_QUESTION_ID]: '新标题', [FOOTER_QUESTION_ID]: '新署名', a: '我' },
			DEFAULT_CARD,
		);

		expect(card.title).toBe('新标题');
		expect(card.footer_text).toBe('新署名');
		expect(card.meta).toEqual([{ id: 'm-a', label: '作者', value: '我' }]);
	});

	it('keeps every metadata row and text block the survey never asked about', () => {
		const base = {
			title: '原本的标题',
			meta: [{ id: 'm-outside', label: '外部', value: '留着' }],
			blocks: [{ id: 'b-outside', label: '外部', text: '留着' }],
			footer_text: '原本的署名',
		};
		const card = apply_answers(
			survey_of([q({ id: 'a', into: 'meta' })]),
			{ [TITLE_QUESTION_ID]: '原本的标题', [FOOTER_QUESTION_ID]: '原本的署名', a: '我' },
			base,
		);

		expect(card.title).toBe('原本的标题');
		expect(card.footer_text).toBe('原本的署名');
		expect(card.meta).toEqual([
			{ id: 'm-outside', label: '外部', value: '留着' },
			{ id: 'm-a', label: 'a', value: '我' },
		]);
		expect(card.blocks).toEqual(base.blocks);
	});

	it('updates a slot in place and drops it when the answer is cleared', () => {
		const base = {
			title: '',
			meta: [
				{ id: 'm-a', label: '旧名', value: '旧' },
				{ id: 'm-outside', label: '外部', value: '留着' },
			],
			blocks: [],
			footer_text: '',
		};
		const survey = survey_of([q({ id: 'a', into: 'meta', label: '新名' })]);

		expect(apply_answers(survey, { ...fixed, a: '新' }, base).meta).toEqual([
			{ id: 'm-a', label: '新名', value: '新' },
			{ id: 'm-outside', label: '外部', value: '留着' },
		]);
		expect(apply_answers(survey, { ...fixed, a: '' }, base).meta).toEqual([
			{ id: 'm-outside', label: '外部', value: '留着' },
		]);
	});

	it('appends a new asked slot after the existing rows', () => {
		const base = {
			title: '',
			meta: [{ id: 'm-outside', label: '外部', value: '留着' }],
			blocks: [],
			footer_text: '',
		};
		const card = apply_answers(survey_of([q({ id: 'a', into: 'meta' })]), { ...fixed, a: '我' }, base);

		expect(card.meta.map((item) => item.id)).toEqual(['m-outside', 'm-a']);
	});

	it('always lets the fixed title and footer be cleared', () => {
		const base = { title: '旧标题', meta: [], blocks: [], footer_text: '旧署名' };
		const answers = { [TITLE_QUESTION_ID]: '', [FOOTER_QUESTION_ID]: '' };

		expect(apply_answers(survey_of(), answers, base)).toMatchObject({ title: '', footer_text: '' });
	});
});
