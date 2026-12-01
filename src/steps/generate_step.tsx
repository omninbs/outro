import { useEffect, useState } from 'preact/hooks';

import { Stage } from '../pages/stage';
import { Button, Panel, SUB_TEXT } from '../components/ui';
import { COPY } from '../lib/copy';
import { OUTPUTS, save_image, type OutputPreset } from '../lib/image';
import type { CardData } from '../lib/types';

// 一次存图：按哪一档排、图叫什么名字，名字在按下那一刻就定死
type Job = { preset: OutputPreset; title: string };

export function GenerateStep({ data, on_preview }: { data: CardData; on_preview: () => void }) {
	// 存图要有一份排好版的卡片才量得出来，而排的这过程不该被人看见：点一下才把结尾页挂在屏幕外，存完就收
	const [job, set_job] = useState<Job | null>(null);
	const [failed, set_failed] = useState(false);
	const [card, set_card] = useState<HTMLElement | null>(null);

	useEffect(() => {
		if (!job || !card) return;
		save_image(card, job.preset, job.title).then(
			() => set_job(null),
			() => {
				set_failed(true);
				set_job(null);
			},
		);
	}, [job, card]);

	// 存图按钮一档一个：按下的那一刻才把结尾页挂出来，存完就收
	const save_buttons = OUTPUTS.map((preset) => (
		<Button
			key={preset.suffix}
			class="narrow:px-1"
			disabled={job !== null}
			on_click={() => {
				set_failed(false);
				set_card(null);
				set_job({ preset, title: data.title });
			}}
		>
			{COPY.action.save}
			{preset.label}
		</Button>
	));

	// 四颗动作排成一行：窄屏收窄按钮的横向留白，仍不换行
	return (
		<Panel title={COPY.step.generate}>
			<p class={`${SUB_TEXT} narrow:px-inset`}>{COPY.hint.generate}</p>
			<div class="flex items-center gap-x-2 narrow:gap-x-1.5 narrow:px-inset">
				<Button variant="primary" class="narrow:px-1" on_click={on_preview}>
					{COPY.action.preview}
				</Button>
				{save_buttons}
			</div>
			{failed && <p class="text-base text-ctp-red narrow:px-inset">{COPY.hint.save_failed}</p>}

			{job && <Stage preset={job.preset} data={data} on_card={set_card} />}
		</Panel>
	);
}
