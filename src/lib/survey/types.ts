// 页面上要写的四块：标题与页脚固定，元数据与文本块由自定义题目写入。
export type Placement = 'title' | 'footer' | 'meta' | 'block';

// 自定义题目只能是元数据或文本块；标题与页脚不参与编辑。
export type QuestionPlacement = Exclude<Placement, 'title' | 'footer'>;

// 一道自定义题：类型决定输入形态，选项决定它是输入框还是可自定义的单选。
export interface Question {
	// 答案落到元数据还是文本块
	into: QuestionPlacement;
	// 题目 id：既是答案的键，也是内容里那条元数据 / 文本块 id 的来源，不能重复
	id: string;
	// 题面文字
	label: string;
	// 选项：没有就留空输入框，有一条以上就先给单选，也仍可自己写
	options?: string[];
}

// 一次答题的表单状态：题目 id → 当时写的字；它不属于内容，点完成才交回去。
export type Answers = Record<string, string>;

// 一份问卷式视图 = 一个地址：打开时把当前内容读进答题框，完成时只把答到的部分盖回去。
// 它不拥有内容，也不是空白表单；内置与自定义都是同一份可存数据，首页按清单顺序铺卡片。
export interface Survey {
	// 视图在地址里的名字，用小写 ASCII；不能占用 outro、surveys 与 step- 开头的步骤地址。
	id: string;
	// 首页卡片上的名字
	title: string;
	// 首页卡片上的一句话说明
	description: string;
	// 可自定义的题目；标题与页脚是每份视图固定出现的题，不在这里。
	questions: Question[];
}
