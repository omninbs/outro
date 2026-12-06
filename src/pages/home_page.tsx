import { use_copy } from '../lib/locale';
import { use_surveys } from '../lib/survey/store';
import { first_step_name } from '../steps/_registry';
import { Panel, SUB_TEXT } from '../components/ui';
import { PageHeader } from './page_header';

// 首页：入口铺成一列卡片、整块可点；问卷清单来自存档，内置与自定义一样可改可删
export function HomePage() {
	const { surveys } = use_surveys();
	const copy = use_copy();
	const edit_id = first_step_name();

	return (
		<div class="flex flex-col gap-6">
			<PageHeader title={copy.brand} description={copy.page.home} />

			<Panel title={copy.entry.edit.title} href={`#${edit_id}`}>
				<p class={`narrow:px-inset ${SUB_TEXT}`}>{copy.entry.edit.description}</p>
			</Panel>

			{surveys.map((survey) => (
				<Panel
					key={survey.id}
					title={survey.title || copy.survey.untitled}
					href={`#${survey.id}`}
				/>
			))}
		</div>
	);
}
