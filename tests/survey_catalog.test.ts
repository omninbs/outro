import { describe, expect, it } from 'vitest';

import {
	add_question,
	move_question,
	new_survey,
	parse_surveys,
	remove_question,
	replace_question,
} from '../src/lib/survey/catalog';
import { FOOTER_QUESTION_ID, TITLE_QUESTION_ID } from '../src/lib/survey/fixed';
import { NEW_SURVEY_ID } from '../src/lib/survey/routes';
import type { Question, QuestionPlacement, Survey } from '../src/lib/survey/types';
import { BUILT_IN_SURVEYS } from '../src/surveys/_registry';

const q = (id: string, into: QuestionPlacement = 'meta'): Question => ({
	id,
	label: id,
	into,
});

const survey_of = (questions: Question[], overrides: Partial<Survey> = {}): Survey => ({
	id: 'test',
	title: '测试',
	questions,
	...overrides,
});

describe('parse_surveys', () => {
	it('round-trips the built-in surveys, which are plain storable data', () => {
		expect(parse_surveys(JSON.stringify(BUILT_IN_SURVEYS))).toEqual(BUILT_IN_SURVEYS);
	});

	it('drops the description kept by older archives', () => {
		const raw = JSON.stringify([{ id: 'old', title: '旧视图', description: '旧说明', questions: [] }]);

		expect(parse_surveys(raw)).toEqual([{ id: 'old', title: '旧视图', questions: [] }]);
	});

	it('drops bad surveys and bad questions, while allowing an empty custom list', () => {
		const raw = JSON.stringify([
			survey_of([q('keep', 'block')]),
			survey_of([q('dup')], { id: 'test' }),
			{ id: 'empty', title: '', questions: [] },
			{
				id: 'all-bad',
				title: '',
				questions: [{ id: 'missing-into', label: '缺类型' }],
			},
			survey_of([q('same'), q('same')], { id: 'dedupe' }),
			survey_of([q('reserved')], { id: 'surveys' }),
			survey_of([q('step')], { id: 'step-summary' }),
		]);
		const parsed = parse_surveys(raw);

		expect(parsed.map((survey) => survey.id)).toEqual(['test', 'empty', 'all-bad', 'dedupe']);
		expect(parsed[1].questions).toEqual([]);
		expect(parsed[2].questions).toEqual([]);
		expect(parsed[3].questions.map((question) => question.id)).toEqual(['same']);
	});

	it('drops fixed placements and fixed ids, keeping metadata and text blocks', () => {
		const raw = JSON.stringify([
			{
				id: 'current',
				title: '当前视图',
				questions: [
					{ id: TITLE_QUESTION_ID, into: 'title', label: '页面标题' },
					{ id: TITLE_QUESTION_ID, into: 'meta', label: '撞固定 id' },
					{ id: 'version', into: 'meta', label: '版本', options: ['A', '   '] },
					{ id: FOOTER_QUESTION_ID, into: 'footer', label: '页脚文字' },
					{ id: 'note', into: 'block', label: '说明' },
				],
			},
		]);

		expect(parse_surveys(raw)[0].questions).toEqual([
			{ id: 'version', label: '版本', into: 'meta', options: ['A'] },
			{ id: 'note', label: '说明', into: 'block' },
		]);
	});

	it('reserves the new-survey route id', () => {
		const raw = JSON.stringify([survey_of([q('a')], { id: NEW_SURVEY_ID })]);

		expect(parse_surveys(raw)).toEqual([]);
	});

	it('keeps at most one custom question per id and normalizes the survey id', () => {
		const raw = JSON.stringify([survey_of([q('a'), q('a')], { id: 'Upper' })]);

		expect(parse_surveys(raw)).toEqual([
			{
				id: 'upper',
				title: '测试',
				questions: [q('a')],
			},
		]);
	});

	it('reads broken or non-list archives as no surveys', () => {
		expect(parse_surveys('{')).toEqual([]);
		expect(parse_surveys('{}')).toEqual([]);
		expect(parse_surveys('null')).toEqual([]);
	});
});

describe('survey catalog edits', () => {
	it('creates a survey with no custom questions, because title and footer are fixed', () => {
		const survey = new_survey('新视图');

		expect(survey.id).toMatch(/^survey-/);
		expect(survey.title).toBe('新视图');
		expect(survey.questions).toEqual([]);
	});

	it('adds, replaces and moves questions without touching their ids', () => {
		const base = survey_of([q('a'), q('b')]);
		const added = add_question(base);
		const new_question = added.questions[2];

		expect(added.questions).toHaveLength(3);
		expect(new_question.id).not.toBe('a');
		expect(new_question.id).not.toBe('b');
		expect(new_question.into).toBe('meta');

		const replaced = replace_question(added, { ...new_question, label: '新题面' });
		expect(replaced.questions[2].label).toBe('新题面');

		const moved = move_question(replaced, new_question.id, -1);
		expect(moved.questions.map((question) => question.id)).toEqual(['a', new_question.id, 'b']);
		expect(move_question(moved, 'a', -1)).toBe(moved);
		expect(move_question(moved, 'b', 1)).toBe(moved);
	});

	it('removes custom questions down to zero', () => {
		const base = survey_of([q('a'), q('b')]);

		expect(remove_question(base, 'a').questions.map((question) => question.id)).toEqual(['b']);
		expect(remove_question(remove_question(base, 'a'), 'b').questions).toEqual([]);
	});
});
