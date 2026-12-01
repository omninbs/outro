import { new_id } from '../id';
import { FOOTER_QUESTION_ID, TITLE_QUESTION_ID } from './fixed';
import { NEW_SURVEY_ID } from './routes';
import type { Question, QuestionPlacement, Survey } from './types';

// 目录里的问卷是可存数据：这里只做形状校准与增删改，不碰内容也不碰界面。
const PLACEMENTS: readonly QuestionPlacement[] = ['meta', 'block'];
const FIXED_IDS = new Set([TITLE_QUESTION_ID, FOOTER_QUESTION_ID]);

// 地址名只用小写 ASCII；问卷列表、预览页与向导步骤已经占了这些名字
const SURVEY_ID = /^[a-z0-9-]+$/;
const RESERVED_IDS = new Set(['outro', 'surveys', NEW_SURVEY_ID]);
const is_reserved = (id: string) => RESERVED_IDS.has(id) || id.startsWith('step-');

const is_record = (value: unknown): value is Record<string, unknown> =>
	!!value && typeof value === 'object' && !Array.isArray(value);

const str = (value: unknown) => (typeof value === 'string' ? value : '');

const is_placement = (value: unknown): value is QuestionPlacement =>
	PLACEMENTS.includes(value as QuestionPlacement);

// 存档里的一道自定义题：id、类型缺一不可；自定义题只能写元数据或文本块
function as_question(value: unknown): Question | null {
	if (!is_record(value)) return null;

	const id = str(value.id).trim();
	const into = value.into;
	if (!id || FIXED_IDS.has(id) || !is_placement(into)) return null;

	const options = Array.isArray(value.options)
		? value.options.filter(
				(option): option is string => typeof option === 'string' && option.trim() !== '',
			)
		: [];

	return {
		id,
		label: str(value.label),
		into,
		...(options.length > 0 ? { options } : {}),
	};
}

// 存档里的一份问卷：标题 / 页脚固定，所以自定义题可以为空；题目 id 不能重复
function as_survey(value: unknown): Survey | null {
	if (!is_record(value)) return null;

	const id = str(value.id).trim().toLowerCase();
	if (!SURVEY_ID.test(id) || is_reserved(id) || !Array.isArray(value.questions)) return null;

	const seen = new Set<string>();
	const questions: Question[] = [];
	for (const raw of value.questions) {
		const question = as_question(raw);
		if (!question || seen.has(question.id)) continue;
		seen.add(question.id);
		questions.push(question);
	}

	return {
		id,
		title: str(value.title),
		description: str(value.description),
		questions,
	};
}

// 存档 JSON → 问卷清单：坏掉的整份丢掉，重复的 id 只留第一份；自定义题可以为空
export function parse_surveys(raw: string): Survey[] {
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return [];
	}
	if (!Array.isArray(parsed)) return [];

	const seen = new Set<string>();
	const surveys: Survey[] = [];
	for (const value of parsed) {
		const survey = as_survey(value);
		if (!survey || seen.has(survey.id)) continue;
		seen.add(survey.id);
		surveys.push(survey);
	}

	return surveys;
}

const with_questions = (survey: Survey, questions: Question[]): Survey => ({ ...survey, questions });

const new_question = (): Question => ({ id: new_id('q-'), label: '', into: 'meta' });

// 新问卷从零道自定义题开始：标题与页脚固定，其余由用户自己加
export const new_survey = (title: string, description: string): Survey => ({
	id: new_id('survey-'),
	title,
	description,
	questions: [],
});

// 加题接在末尾；题目 id 稳定，答案才能认出内容里的同一格
export const add_question = (survey: Survey): Survey =>
	with_questions(survey, [...survey.questions, new_question()]);

export const replace_question = (survey: Survey, question: Question): Survey =>
	with_questions(
		survey,
		survey.questions.map((item) => (item.id === question.id ? question : item)),
	);

// 自定义题可以删到零：标题与页脚仍然还在
export const remove_question = (survey: Survey, id: string): Survey =>
	with_questions(
		survey,
		survey.questions.filter((question) => question.id !== id),
	);

// 顺序就是答案在清单里的落点：只在相邻两题之间换位
export const move_question = (survey: Survey, id: string, by: -1 | 1): Survey => {
	const from = survey.questions.findIndex((question) => question.id === id);
	const to = from + by;
	if (from < 0 || to < 0 || to >= survey.questions.length) return survey;

	const questions = [...survey.questions];
	[questions[from], questions[to]] = [questions[to], questions[from]];
	return with_questions(survey, questions);
};
