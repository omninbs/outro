import { COPY } from '../lib/copy';
import { clear_card } from '../lib/persist';
import { use_router } from '../lib/router';
import { clear_surveys } from '../lib/survey/archive';
import { clear_draft } from '../lib/survey/draft';
import { SURVEYS_ROUTE } from '../lib/survey/routes';
import { use_surveys } from '../lib/survey/store';
import { first_step_name } from '../steps/_registry';
import { ActionRow, Button, ConfirmButton, Panel, SUB_TEXT } from '../components/ui';
import { PageHeader } from './page_header';

// 首页：入口铺成一列卡片、整块可点；问卷清单来自存档，内置与自定义一样可改可删
export function HomePage() {
	const { surveys } = use_surveys();
	const { navigate } = use_router();

	// 删除本应用自己的存档，清掉地址后重新加载，让首次初始化重新铺默认数据
	const delete_data = () => {
		clear_card();
		clear_surveys();
		clear_draft();
		window.location.replace(window.location.pathname + window.location.search);
	};

	const entries = [
		{ id: first_step_name(), ...COPY.entry.edit },
		...surveys.map((survey) => ({
			id: survey.id,
			title: survey.title || COPY.survey.untitled,
			description: survey.description,
		})),
	];

	return (
		<div class="flex flex-col gap-6">
			<PageHeader title={COPY.brand} description={COPY.page.home} />

			<div class="flex flex-col gap-6">
				{entries.map((entry) => (
					<Panel key={entry.id} title={entry.title} href={`#${entry.id}`}>
						{entry.description && (
							<p class={`narrow:px-inset ${SUB_TEXT}`}>{entry.description}</p>
						)}
					</Panel>
				))}
			</div>

			<ActionRow>
				<div class="flex items-center gap-2">
					<Button on_click={() => navigate(SURVEYS_ROUTE)}>{COPY.action.manage_surveys}</Button>
					<ConfirmButton
						confirm_label={COPY.action.confirm_delete_data}
						on_confirm={delete_data}
					>
						{COPY.action.delete_data}
					</ConfirmButton>
				</div>
			</ActionRow>
		</div>
	);
}
