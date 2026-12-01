import type { Survey } from '../lib/survey/types';

import { logic_redstone_music_survey } from './logic_redstone_music';

// 内置问卷：只作首次打开的种子；之后与自定义问卷一样存在浏览器里，可改可删
// 加一份内置 = 加一个文件 + 加一行
export const BUILT_IN_SURVEYS: Survey[] = [logic_redstone_music_survey];
