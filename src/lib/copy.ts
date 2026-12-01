// 界面文案集中定义：界面显示的文字一律取此处，一处定义、各处引用。
export const COPY = {
	// 应用名：用得到它的地方都取这里
	brand: '结尾页生成器',

	// 页脚品牌栏那一句：一句话说清这个工具是干什么的
	tagline: '一个生成视频结尾信息页的小工具',

	// 页面标题块里的标题与说明：每页各一份
	page: {
		home: '选一种方式编辑当前内容',
		wizard: '按步骤填写内容，最后生成结尾页',
		surveys: '问卷视图',
		surveys_description: '新建、编辑或删除问卷视图；标题与页脚固定，其余题目可增删',
		survey_editor: '编辑问卷视图',
		survey_editor_description: '标题与页脚固定；其余题目可选元数据或文本块，改动自动保存到草稿，保存后写入列表',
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
		survey_description: '说明',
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
		reset: '重置',
		confirm_reset: '确认重置',
		// 问卷答完，把答到的部分盖回当前内容
		finish: '完成',
		prev: '上一步',
		next: '下一步',
		// 页脚那条外链的名字
		source: '源代码',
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
	},

	// 三档成品的名字：存图按钮上接在「保存」后面，认的是哪一档
	output: {
		portrait: '竖版',
		square: '方版',
		landscape: '横版',
	},

	// 问卷目录：内置与自定义共用这套词
	survey: {
		untitled: '未命名问卷视图',
		new_title: '新问卷视图',
		new_description: '在当前内容上按题修改',
		option_hint: '填写选项',
		question_count: '道题目',
		empty: '还没有问卷视图',
		type: {
			meta: '元数据',
			block: '文本块',
		},
	},

	// 「生成」那一步的说明段与存图失败提示
	hint: {
		generate:
			'点「预览」看到的就是成品本身，那一屏点哪儿都能回来；' +
			'存图是下面那三颗，各存一档比例，三种比例各自排版，内容四周都留着边距。',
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
