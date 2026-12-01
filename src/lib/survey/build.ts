import type { CardData, MetaItem, TextBlock } from '../types';
import { FIXED_QUESTIONS, type FixedQuestion } from './fixed';
import type { Answers, Question, Survey } from './types';

// 一次答题的题目集合：标题与页脚固定，再并入自定义题
const all_questions = (survey: Survey): (Question | FixedQuestion)[] => [
	...FIXED_QUESTIONS,
	...survey.questions,
];

// 内容的 id 由题目 id 推出来：随机 id 会让清单每次换一批身份、整列重挂载。
const meta_id = (question: Question) => `m-${question.id}`;
const block_id = (question: Question) => `b-${question.id}`;

// 问到的槽位按题面顺序排：合并时新行接在同去处的已有行后面
const slot_ids = (survey: Survey, into: 'meta' | 'block') => {
	const id_of = into === 'meta' ? meta_id : block_id;
	return survey.questions.filter((question) => question.into === into).map(id_of);
};

const answer_of = (answers: Answers, question: Question | FixedQuestion) =>
	(answers[question.id] ?? '').trim();

// 把答案整理成内容里的槽位：固定题总会写入，没问到的元数据 / 文本块由调用方保留。
export function answer_slots(survey: Survey, answers: Answers): Partial<CardData> {
	const meta: MetaItem[] = [];
	const blocks: TextBlock[] = [];
	const said: Partial<CardData> = { meta, blocks };

	for (const question of all_questions(survey)) {
		const value = answer_of(answers, question);

		switch (question.into) {
			case 'title':
				said.title = value;
				break;
			case 'footer':
				said.footer_text = value;
				break;
			case 'meta':
				if (value) meta.push({ id: meta_id(question), label: question.label, value });
				break;
			case 'block':
				if (value) {
					blocks.push({
						id: block_id(question),
						label: question.label,
						text: value,
					});
				}
				break;
		}
	}

	return said;
}

// 内容里这一题留下的那格：没有这一格就说明还没答过
function slot_answer(question: Question | FixedQuestion, card: CardData): string | undefined {
	switch (question.into) {
		case 'title':
			return card.title;
		case 'footer':
			return card.footer_text;
		case 'meta':
			return card.meta.find((item) => item.id === meta_id(question))?.value;
		case 'block':
			return card.blocks.find((block) => block.id === block_id(question))?.text;
	}
}

// 打开视图先看当前内容：有一格就带现值，没有就空着，不替人填预设
export function read_answers(survey: Survey, card: CardData): Answers {
	return Object.fromEntries(
		all_questions(survey).map((question) => [question.id, slot_answer(question, card) ?? '']),
	);
}

// 问到的槽位在原处换上新答案、空了就撤掉；没问到的留在原地，顺序不动。
function merge_slots<T extends { id: string }>(base: T[], values: T[], order: string[]): T[] {
	const by_id = new Map(values.map((item) => [item.id, item]));
	const asked = new Set(order);
	const placed = new Set<string>();
	const merged: T[] = [];

	for (const item of base) {
		if (!asked.has(item.id)) {
			merged.push(item);
			continue;
		}
		const value = by_id.get(item.id);
		if (value && !placed.has(item.id)) merged.push(value);
		placed.add(item.id);
	}

	for (const id of order) {
		const value = by_id.get(id);
		if (value && !placed.has(id)) merged.push(value);
	}

	return merged;
}

// 答题结束：把答到的部分盖回当前内容，没问到的一律不动——视图只改它问过的地方。
export function apply_answers(survey: Survey, answers: Answers, base: CardData): CardData {
	const said = answer_slots(survey, answers);

	return {
		title: said.title ?? base.title,
		meta: merge_slots(base.meta, said.meta ?? [], slot_ids(survey, 'meta')),
		blocks: merge_slots(base.blocks, said.blocks ?? [], slot_ids(survey, 'block')),
		footer_text: said.footer_text ?? base.footer_text,
	};
}
