// 界面文案集中定义：界面显示的文字一律取此处，一处定义、各处引用。
const ZH = {
	// 应用名：用得到它的地方都取这里
	brand: '结尾页生成器',

	// 页脚品牌栏那一句：一句话说清这个工具是干什么的
	tagline: '一个生成视频结尾信息页的小工具',

	// 页面标题块里的标题与说明：每页各一份
	page: {
		home: '选一种方式编辑当前内容',
		wizard: '按步骤填写内容，最后生成结尾页',
		surveys: '问卷视图',
		surveys_description: '管理当前内容的问卷视图',
		// 问卷视图与编辑页共用这一句：两处说的是同一件事
		survey_view_description: '通过问卷视图按题修改当前内容',
		survey_editor: '编辑问卷视图',
	},

	// 首页入口：编辑表单直接进向导，不是问卷，所以不放进问卷数据
	entry: {
		edit: {
			title: '编辑表单',
			description: '直接编辑当前内容',
		},
	},

	// 三个步骤：步骤条、该步的面板标题、清单里的分组都取这里
	step: {
		summary: '摘要',
		describe: '描述',
		generate: '生成',
	},

	// 区块名：面板标题与清单里的分组标题
	section: {
		title: '标题',
		meta: '元数据',
		blocks: '文本块',
		footer: '页脚',
		list: '清单',
		links: '链接',
		view: '视图信息',
	},

	// 字段名：输入框的标签，以及清单里对应那一行的标签
	field: {
		// 面板标题已经写着「标题」，这一栏的标签就得自己说清是哪一个标题
		title: '页面标题',
		footer_text: '页脚文字',
		meta_label: '名称',
		meta_value: '填写内容',
		block_label: '小标题（可留空）',
		block_text: '正文',
		survey_name: '名称',
		question_label: '题面',
		question_type: '题目类型',
		question_options: '默认选项',
	},

	// 动作名：按钮上的字
	action: {
		add_meta: '添加元数据',
		add_block: '添加文本块',
		preview: '预览',
		// 最终页那一屏整块可点，这个动作名只在无障碍里念得出来
		back_to_edit: '返回编辑',
		// 存图按钮与问卷保存共用它：按钮挤在一行里，动作名得短；存图时后面接的是那一档的名字
		save: '保存',
		// 问卷答完，把答到的部分盖回当前内容
		finish: '完成',
		prev: '上一步',
		next: '下一步',
		// 页脚两条外链的名字
		source: '源代码',
		contribute: '投稿问卷视图',
		back_home: '返回主页',
		manage_surveys: '管理问卷视图',
		delete_data: '删除数据',
		confirm_delete_data: '确认删除',
		new_survey: '新建问卷视图',
		edit_survey: '编辑',
		delete_survey: '删除',
		confirm_delete_survey: '确认删除',
		add_question: '添加题目',
		delete_question: '删除题目',
		add_option: '添加选项',
		delete_option: '删除选项',
		move_up: '上移',
		move_down: '下移',
		back_to_surveys: '返回列表',
		confirm_discard: '确认放弃',
		// 一行、一块、一条选项的行尾删除：只是删掉这一项，不说删的是什么
		delete: '删除',
		// 确认态的第二下：动作名翻成了问句，这一句替屏幕阅读器说清还要再按一下
		confirming: '再点一下确认',
	},

	// 三档成品的名字：存图按钮上接在「保存」后面，认的是哪一档
	output: {
		portrait: '竖版',
		square: '方版',
		landscape: '横版',
	},

	// 切换语言那一行：说的是「切到哪一种」，按当前界面语言写
	switch_to: {
		'zh-CN': '切换至中文',
		en: '切换至英文',
	},

	// 问卷目录：内置与自定义共用这套词
	survey: {
		untitled: '未命名问卷视图',
		placeholder: {
			title: '新建问卷视图',
			question: '未命名题目',
		},
		option_hint: '填写选项',
		question_count: '道题目',
		empty: '还没有问卷视图',
		type: {
			meta: '元数据',
			block: '文本块',
		},
		// 单选那一组的第三种形态：自己写；叉掉回到预设
		choice: {
			custom: '自定义',
			write_own: '自己写',
			revert: '退回选项',
		},
	},

	// 「生成」那一步的说明段与存图失败提示
	hint: {
		generate: '在预览界面点击任意处返回',
		save_failed: '存不下来，这个浏览器画不出图片。',
	},

	// 占位提示：留空就是不印出来，不是兜底文案
	placeholder: '不显示',

	// 清单里某一段空着时的提示，只说「这一段是空的」
	empty: '留空',

	// 空列表上那颗添加按钮的第一行：只说缺什么，添加动作在它下面一行
	empty_meta: '没有元数据',
	empty_blocks: '没有文本块',
	empty_options: '没有选项',
} as const;

// 每种语言都得把同一套话说全：漏一句、多说一句，编译期就报出来
type CopyShape<T> = { [K in keyof T]: T[K] extends string ? string : CopyShape<T[K]> };
export type Copy = CopyShape<typeof ZH>;

// 语言：地址、界面文案、浏览器语言三处认的只有这两个
export type Locale = 'zh-CN' | 'en';

const EN: Copy = {
	brand: 'Outro Page Maker',
	tagline: 'A small tool for making video outro pages',

	page: {
		home: 'Pick a way to edit the current content',
		wizard: 'Fill in the content step by step, then build the outro page',
		surveys: 'Survey views',
		surveys_description: 'Manage survey views of the current content',
		survey_view_description: 'Edit the current content one question at a time',
		survey_editor: 'Edit survey view',
	},

	entry: {
		edit: {
			title: 'Edit form',
			description: 'Edit the current content directly',
		},
	},

	step: {
		summary: 'Summary',
		describe: 'Describe',
		generate: 'Generate',
	},

	section: {
		title: 'Title',
		meta: 'Metadata',
		blocks: 'Text blocks',
		footer: 'Footer',
		list: 'List',
		links: 'Links',
		view: 'View info',
	},

	field: {
		title: 'Page title',
		footer_text: 'Footer text',
		meta_label: 'Name',
		meta_value: 'Content',
		block_label: 'Heading (optional)',
		block_text: 'Body',
		survey_name: 'Name',
		question_label: 'Question',
		question_type: 'Question type',
		question_options: 'Default options',
	},

	action: {
		add_meta: 'Add metadata',
		add_block: 'Add text block',
		preview: 'Preview',
		back_to_edit: 'Back to editing',
		save: 'Save',
		finish: 'Finish',
		prev: 'Back',
		next: 'Next',
		source: 'Source code',
		contribute: 'Submit a survey view',
		back_home: 'Back to home',
		manage_surveys: 'Manage survey views',
		delete_data: 'Delete data',
		confirm_delete_data: 'Confirm delete',
		new_survey: 'New survey view',
		edit_survey: 'Edit',
		delete_survey: 'Delete',
		confirm_delete_survey: 'Confirm delete',
		add_question: 'Add question',
		delete_question: 'Delete question',
		add_option: 'Add option',
		delete_option: 'Delete option',
		move_up: 'Move up',
		move_down: 'Move down',
		back_to_surveys: 'Back to list',
		confirm_discard: 'Confirm discard',
		delete: 'Delete',
		confirming: 'Press again to confirm',
	},

	output: {
		portrait: 'Portrait',
		square: 'Square',
		landscape: 'Landscape',
	},

	switch_to: {
		'zh-CN': 'Switch to Chinese',
		en: 'Switch to English',
	},

	survey: {
		untitled: 'Untitled survey view',
		placeholder: {
			title: 'New survey view',
			question: 'Untitled question',
		},
		option_hint: 'Option text',
		question_count: 'questions',
		empty: 'No survey views yet',
		type: {
			meta: 'Metadata',
			block: 'Text block',
		},
		choice: {
			custom: 'Custom',
			write_own: 'Write your own',
			revert: 'Back to options',
		},
	},

	hint: {
		generate: 'Tap anywhere on the preview to go back',
		save_failed: 'Could not save: this browser cannot draw the image.',
	},

	placeholder: 'Not shown',

	empty: 'Empty',

	empty_meta: 'No metadata',
	empty_blocks: 'No text blocks',
	empty_options: 'No options',
};

// 语言表：界面文案按当前语言从这儿取
export const COPY: Record<Locale, Copy> = { 'zh-CN': ZH, en: EN };
