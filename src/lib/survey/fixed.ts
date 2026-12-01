// 固定题的 id 就是答案的键；带前缀，避免与自定义题目的 id 撞车。
export const TITLE_QUESTION_ID = 'fixed-title';
export const FOOTER_QUESTION_ID = 'fixed-footer';

export interface FixedQuestion {
	id: string;
	into: 'title' | 'footer';
}

export const FIXED_QUESTIONS: readonly FixedQuestion[] = [
	{ id: TITLE_QUESTION_ID, into: 'title' },
	{ id: FOOTER_QUESTION_ID, into: 'footer' },
];
