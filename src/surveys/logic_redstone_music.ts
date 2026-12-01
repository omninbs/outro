import type { Survey } from '../lib/survey/types';

// 逻辑红石音乐：这些作品的一份问卷式视图；类别名写全，选项最新在前
export const logic_redstone_music_survey: Survey = {
	id: 'logic-redstone-music',
	title: '逻辑红石音乐',
	description: '在当前内容上按题修改，适用于逻辑红石音乐类作品',
	questions: [
		{
			into: 'meta',
			id: 'version',
			label: '适用版本',
			options: ['JE26.1+', 'JE1.21+', 'JE26.1+ & BE26.10+', 'JE1.21+ & BE1.21.0+', 'JE1.14+ & BE1.13.0+'],
		},
		{
			into: 'meta',
			id: 'state_space',
			label: '状态空间族',
			// 问的是**族**：多族 = 不同初始状态各走一套互不相通的状态空间，无分歧 = 只有单调的一条推进
			options: ['单调（无分歧）', '多族（状态编码）'],
		},
		{
			into: 'meta',
			id: 'architecture',
			label: '架构/体系',
		},
		{
			into: 'meta',
			id: 'compression_ratio',
			// 「比」指音符盒/音符：同域还有复用率，两个数会分叉，名称里只能容一个方向
			label: '音符压缩比',
		},
		{
			into: 'meta',
			id: 'build_requirement',
			label: '建造要求',
			options: ['无要求', '不建议跨区块', '方向性', '位置性'],
		},
		{
			into: 'meta',
			id: 'bedrock',
			label: '基岩版兼容',
			options: ['无差异', '需调整延时补偿', '请查看对应版本'],
		},
		{
			into: 'meta',
			id: 'original_author',
			label: '原曲作者',
		},
		{
			into: 'meta',
			id: 'score_author',
			label: '乐谱作者',
		},
		{
			into: 'meta',
			id: 'structure_author',
			label: '结构作者',
		},
		{
			into: 'meta',
			id: 'video_author',
			label: '视频作者',
		},
		{
			into: 'meta',
			id: 'license',
			label: '转载和再制',
			options: ['禁止', '要求可溯源且非营利', '要求可溯源'],
		},
		{
			into: 'block',
			id: 'colophon',
			label: '尾注',
			options: ['感谢参与贡献的全体群众与制作团队 uwu'],
		},
		{
			into: 'block',
			id: 'guide',
			label: '指南',
			options: [
				'建造红石音乐所需要具备的基础知识请参考基础教学。',
				'建造红石音乐所需要具备的基础知识请参考基础教学；作品已发布，可查看和下载。',
			],
		},
	],
};
