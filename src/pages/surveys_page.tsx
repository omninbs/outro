import { use_copy } from '../lib/locale';
import { use_router } from '../lib/router';
import { NEW_SURVEY_ROUTE, survey_edit_route } from '../lib/survey/routes';
import { use_surveys } from '../lib/survey/store';
import { ActionGroup, AddButton, Button, ConfirmButton, Panel } from '../components/ui';
import { PageHeader } from './page_header';

// 问卷目录：内置与自定义同列，可新建、编辑、删除；删除立即写进存档
export function SurveysPage() {
	const { surveys, remove } = use_surveys();
	const { navigate } = use_router();
	const copy = use_copy();

	const create = () => navigate(NEW_SURVEY_ROUTE);

	return (
		<div class="flex flex-col gap-6">
			<PageHeader title={copy.page.surveys} description={copy.page.surveys_description} />

			<div class="flex flex-col gap-6">
				{surveys.map((survey) => (
					<Panel key={survey.id} title={survey.title || copy.survey.untitled}>
						<div class="flex flex-col gap-3">
							<p class="text-base text-ctp-overlay0 narrow:px-inset">
								{survey.questions.length} {copy.survey.question_count}
							</p>

							<ActionGroup>
								<Button on_click={() => navigate(survey_edit_route(survey.id))}>
									{copy.action.edit_survey}
								</Button>
								<ConfirmButton
									confirm_label={copy.action.confirm_delete_survey}
									confirm_hint={copy.action.confirming}
									on_confirm={() => remove(survey.id)}
								>
									{copy.action.delete_survey}
								</ConfirmButton>
							</ActionGroup>
						</div>
					</Panel>
				))}

				<AddButton empty={surveys.length === 0 ? copy.survey.empty : undefined} on_click={create}>
					{copy.action.new_survey}
				</AddButton>
			</div>
		</div>
	);
}
