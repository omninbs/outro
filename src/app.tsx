import { OutroPage } from './pages/outro_page';
import { FilledList } from './pages/filled_list';
import { HomePage } from './pages/home_page';
import { PageShell } from './pages/page_shell';
import { NewSurveyEditorPage, SurveyEditorPage } from './pages/survey_editor_page';
import { SurveyPage } from './pages/survey_page';
import { SurveysPage } from './pages/surveys_page';
import { WizardShell } from './pages/wizard_shell';
import { Button, ActionRow, RISE } from './components/ui';
import { use_copy } from './lib/locale';
import { use_keyboard_modality } from './lib/keyboard_modality';
import { use_router } from './lib/router';
import { use_card } from './lib/store';
import { apply_answers, read_answers } from './lib/survey/build';
import { NEW_SURVEY_ROUTE, SURVEYS_ROUTE, survey_edit_id } from './lib/survey/routes';
import { use_surveys } from './lib/survey/store';
import type { Answers, Survey } from './lib/survey/types';
import {
	STEPS,
	last_step_name,
	step_route,
	type StepContext,
	type StepEntry,
} from './steps/_registry';

// 路由只在这里发生：hash 是哪个名字就渲染哪一页，认不出（含空）就是主页
export function App() {
	use_keyboard_modality();
	const { name } = use_router();
	const { surveys } = use_surveys();

	// 逐类认地址：预览页、步骤、问卷目录与编辑器、问卷本身依次认，都不命中才是主页
	const step = STEPS.find((step) => step_route(step.id) === name);
	const editing = surveys.find((survey) => survey.id === survey_edit_id(name));
	const survey = surveys.find((survey) => survey.id === name);

	return name === 'outro' ? (
		<OutroView />
	) : step ? (
		<WizardView step={step} />
	) : name === SURVEYS_ROUTE ? (
		<SurveysView />
	) : name === NEW_SURVEY_ROUTE ? (
		<NewSurveyView />
	) : editing ? (
		<SurveyEditorView survey={editing} />
	) : survey ? (
		<SurveyView survey={survey} />
	) : (
		<HomeView />
	);
}

// 向导页：一步一页
function WizardView({ step }: { step: StepEntry }) {
	const { navigate } = use_router();
	const { data, patch } = use_card();
	const copy = use_copy();
	const index = STEPS.indexOf(step);
	// 步骤名跟着界面语言走，步骤表说的只是它叫哪一步
	const steps = STEPS.map((entry) => ({ ...entry, label: copy.step[entry.id] }));
	const ctx: StepContext = {
		data,
		patch,
		on_preview: () => navigate('outro'),
	};

	return (
		<PageShell footer={["back", "manage", "lang", "delete"]}>
			<WizardShell
				steps={steps}
				current={index}
				on_select={(at) => navigate(step_route(STEPS[at].id))}
				side_list={<FilledList data={data} />}
			>
				<div key={step.id} class={`flex flex-col gap-6 ${RISE}`}>
					{step.body(ctx)}
				</div>

				{step.list_below && (
					<div class="wide:hidden">
						<FilledList data={data} />
					</div>
				)}

				<WizardNav index={index} />
			</WizardShell>
		</PageShell>
	);
}

// 向导底部那排动作：第一步只回主页，中间加「上一步」，最后一步没有「下一步」
function WizardNav({ index }: { index: number }) {
	const { navigate } = use_router();
	const copy = use_copy();

	return (
		<ActionRow>
			{index === 0 ? (
				<Button on_click={() => navigate(null)}>{copy.action.back_home}</Button>
			) : (
				<Button on_click={() => navigate(step_route(STEPS[index - 1].id))}>
					{copy.action.prev}
				</Button>
			)}
			{index < STEPS.length - 1 && (
				<Button variant="primary" on_click={() => navigate(step_route(STEPS[index + 1].id))}>
					{copy.action.next}
				</Button>
			)}
		</ActionRow>
	);
}

// 问卷页：当前内容的一份问卷式视图；换一份就换一套题，换 key 让表单重建
function SurveyView({ survey }: { survey: Survey }) {
	const { navigate } = use_router();
	const { data, patch } = use_card();
	const finish = (answers: Answers) => {
		patch(apply_answers(survey, answers, data));
		navigate(last_step_name());
	};

	return (
		<PageShell width="standard" footer={["back", "manage", "lang", "delete"]}>
			<SurveyPage
				key={survey.id}
				survey={survey}
				initial_answers={read_answers(survey, data)}
				on_finish={finish}
			/>
		</PageShell>
	);
}

// 预览页：拿去截图的那一屏，点任意处退回向导最后一步
function OutroView() {
	const { navigate } = use_router();
	const { data } = use_card();
	return (
		<PageShell theme="latte" width={null} footer={false}>
			<OutroPage data={data} on_exit={() => navigate(last_step_name())} />
		</PageShell>
	);
}

// 问卷目录页：问卷清单，新建、编辑、删除都在这里
function SurveysView() {
	return (
		<PageShell width="standard" footer={["back", "contribute", "lang", "delete"]}>
			<SurveysPage />
		</PageShell>
	);
}

// 新建问卷：保存前只在编辑器里起草，不进入目录
function NewSurveyView() {
	return (
		<PageShell width="standard" footer={["back", "manage", "lang", "delete"]}>
			<NewSurveyEditorPage />
		</PageShell>
	);
}

// 问卷编辑页：改动留在草稿里，保存后写回目录
function SurveyEditorView({ survey }: { survey: Survey }) {
	return (
		<PageShell width="standard" footer={["back", "manage", "lang", "delete"]}>
			<SurveyEditorPage key={survey.id} survey={survey} />
		</PageShell>
	);
}

// 主页：认不出名字的落点
function HomeView() {
	return (
		<PageShell width="standard" footer={["manage", "source", "lang", "delete"]}>
			<HomePage />
		</PageShell>
	);
}
