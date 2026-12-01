import { COPY } from '../lib/copy';
import { use_router } from '../lib/router';
import { NEW_SURVEY_ROUTE, survey_edit_route } from '../lib/survey/routes';
import { use_surveys } from '../lib/survey/store';
import { ActionRow, AddButton, Button, ConfirmButton, Panel, SUB_TEXT } from '../components/ui';
import { PageHeader } from './page_header';

// 问卷目录：内置与自定义同列，可新建、编辑、删除；删除立即写进存档
export function SurveysPage() {
	const { surveys, remove } = use_surveys();
	const { navigate } = use_router();

	const create = () => navigate(NEW_SURVEY_ROUTE);

	return (
		<div class="flex flex-col gap-6">
			<PageHeader title={COPY.page.surveys} description={COPY.page.surveys_description} />

			<div class="flex flex-col gap-6">
				{surveys.map((survey) => (
					<Panel key={survey.id} title={survey.title || COPY.survey.untitled}>
						<div class="flex flex-col gap-3 narrow:px-inset">
							{survey.description && <p class={SUB_TEXT}>{survey.description}</p>}

							<p class="text-base text-ctp-overlay0">
								{survey.questions.length} {COPY.survey.question_count}
							</p>

							<div class="flex flex-wrap gap-2">
								<Button on_click={() => navigate(survey_edit_route(survey.id))}>
									{COPY.action.edit_survey}
								</Button>
								<ConfirmButton
									confirm_label={COPY.action.confirm_delete_survey}
									on_confirm={() => remove(survey.id)}
								>
									{COPY.action.delete_survey}
								</ConfirmButton>
							</div>
						</div>
					</Panel>
				))}

				<AddButton empty={surveys.length === 0 ? COPY.survey.empty : undefined} on_click={create}>
					{COPY.action.new_survey}
				</AddButton>
			</div>

			<ActionRow>
				<Button on_click={() => navigate(null)}>{COPY.action.back_home}</Button>
			</ActionRow>
		</div>
	);
}
