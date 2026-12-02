// 排版的公共片段：同一串类名抄到三处以上就是样式而不是排版细节

// 正文的次要文字：说明、描述、左栏标签
export const SUB_TEXT = 'text-base leading-relaxed text-ctp-subtext0';

// 标题的字样：同一层级的标题必须同款，页面标题与页脚那两栏的标题共用它
export const HEADING = 'text-lg font-semibold';

// 卡片里「一块内容的名字」的字样：面板标题与清单里的分组标题共用它，字号由调用点给
export const CARD_HEADING = 'font-semibold tracking-wide text-ctp-subtext1';

// 文本块的小标题：清单与结尾页共用它，同一块内容在两处只能长一个样
export const BLOCK_HEADING = 'font-bold tracking-widest text-ctp-mauve';

// 动效全应用只有这一份：只留能淡的属性、几何一概不插值，节奏快而轻、不回弹
const MOTION =
	'transition-[opacity,color,background-color,border-color,display] ' +
	'duration-150 ease-out motion-reduce:transition-none';

// 出现 / 消失：显隐本身是硬切，所以让它淡着来去
export const FADE = `${MOTION} transition-discrete`;

// 新挂上来的一行 / 一块：从透明淡进来，不要「啪」地出现
export const RISE = `${MOTION} starting:opacity-0`;

// 交互态的颜色渐变：反馈是元素自己变色，不位移、不换形状，贴框的图标按钮连淡底也不给
export const HOVER = MOTION;

// 键盘焦点只有这一份：绿色描边，鼠标点击不出现
export const FOCUS =
	'group-data-[keyboard=true]:focus:outline-2 ' +
	'group-data-[keyboard=true]:focus:outline-offset-2 ' +
	'group-data-[keyboard=true]:focus:outline-ctp-green';

// 焦点落在内部控件上时，由外框显示焦点（选项、整卡链接）
export const FOCUS_WITHIN =
	'group-data-[keyboard=true]:has-[:focus]:outline-2 ' +
	'group-data-[keyboard=true]:has-[:focus]:outline-offset-2 ' +
	'group-data-[keyboard=true]:has-[:focus]:outline-ctp-green';

// 输入框聚焦时描边自己变成主题色，鼠标点入也有回应；绿色焦点环仍只在键盘模态下画
export const FIELD_FOCUS =
	'focus-within:border-ctp-mauve ' +
	'group-data-[keyboard=true]:has-[input:focus]:outline-2 ' +
	'group-data-[keyboard=true]:has-[input:focus]:outline-offset-2 ' +
	'group-data-[keyboard=true]:has-[input:focus]:outline-ctp-green ' +
	'group-data-[keyboard=true]:has-[textarea:focus]:outline-2 ' +
	'group-data-[keyboard=true]:has-[textarea:focus]:outline-offset-2 ' +
	'group-data-[keyboard=true]:has-[textarea:focus]:outline-ctp-green';

// 满屏的焦点环向内收，贴着视口的外描边会被裁掉
export const FOCUS_INSET =
	'group-data-[keyboard=true]:focus:outline-2 ' +
	'group-data-[keyboard=true]:focus:outline-ctp-green ' +
	'group-data-[keyboard=true]:focus:outline-offset-[-2px]';
