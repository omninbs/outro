import { useEffect, useState } from 'preact/hooks';

import { Stage } from '../pages/stage';
import { Button, ActionGroup, Panel, SUB_TEXT } from '../components/ui';
import { OUTPUTS, save_image, type OutputPreset } from '../lib/image';
import { use_copy } from '../lib/locale';
import type { CardData } from '../lib/types';

// 一次存图：按哪一档排、图叫什么名字，名字在按下那一刻就定死
type Job = { preset: OutputPreset; title: string };

export function GenerateStep({ data, on_preview }: { data: CardData; on_preview: () => void }) {
	const copy = use_copy();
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
			disabled={job !== null}
			on_click={() => {
				set_failed(false);
				set_card(null);
				set_job({ preset, title: data.title });
			}}
		>
			{copy.action.save}
			{copy.output[preset.name]}
		</Button>
	));

	// 四颗动作一组：窄屏各占一行，谁也用不着挤出标准盒子
	return (
		<Panel title={copy.step.generate}>
			<p class={`${SUB_TEXT} narrow:px-inset`}>{copy.hint.generate}</p>
			<ActionGroup>
				<Button variant="primary" on_click={on_preview}>
					{copy.action.preview}
				</Button>
				{save_buttons}
			</ActionGroup>
			{failed && <p class="text-base text-ctp-red narrow:px-inset">{copy.hint.save_failed}</p>}

			{job && <Stage preset={job.preset} data={data} on_card={set_card} />}
		</Panel>
	);
}
