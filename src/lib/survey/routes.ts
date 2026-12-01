// 问卷目录的地址：一层是清单，下面一层是某一份的编辑器
export const SURVEYS_ROUTE = 'surveys';

const EDIT_PREFIX = `${SURVEYS_ROUTE}/`;

// 新建草稿的地址：它在保存前没有 id，也不属于目录
export const NEW_SURVEY_ID = 'new';
export const NEW_SURVEY_ROUTE = `${EDIT_PREFIX}${NEW_SURVEY_ID}`;

export const survey_edit_route = (id: string) => `${EDIT_PREFIX}${id}`;

// 从地址认出编辑的是哪一份；不是编辑页就是空字符串
export const survey_edit_id = (name: string) =>
	name.startsWith(EDIT_PREFIX) ? name.slice(EDIT_PREFIX.length) : '';
