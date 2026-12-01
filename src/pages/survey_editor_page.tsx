import { useEffect, useState } from 'preact/hooks';

import { ChoiceInput } from '../components/widgets/choice_input';
import { OptionEditor } from '../components/widgets/option_editor';
import { COPY } from '../lib/copy';
import { use_router } from '../lib/router';
import {
	add_question,
	move_question,
	new_survey,
	remove_question,
	replace_question,
} from '../lib/survey/catalog';
import { clear_draft, load_draft, save_draft } from '../lib/survey/draft';
import { NEW_SURVEY_ID, SURVEYS_ROUTE } from '../lib/survey/routes';
import { use_surveys } from '../lib/survey/store';
import type { Question, QuestionPlacement, Survey } from '../lib/survey/types';
import {
	ActionRow,
	AddButton,
	Button,
	ConfirmButton,
	Field,
	IconButton,
	Panel,
	TextInput,
} from '../components/ui';
import { PageHeader } from './page_header';

const TYPE_OPTIONS = [
	{ value: 'meta', label: COPY.survey.type.meta },
	{ value: 'block', label: COPY.survey.type.block },
] as const;

const OPTION_COPY = {
	label: COPY.field.question_options,
	value: COPY.survey.option_hint,
	empty: COPY.empty_options,
	add: COPY.action.add_option,
	remove: COPY.action.delete_option,
};

// 一道自定义题的编辑块：题面、元数据 / 文本块、选项与顺序都在这儿
function QuestionEditor({
	question,
	can_up,
	can_down,
	on_change,
	on_remove,
	on_move,
}: {
	question: Question;
	can_up: boolean;
	can_down: boolean;
	on_change: (question: Question) => void;
	on_remove: () => void;
	on_move: (by: -1 | 1) => void;
}) {
	const update = (patch: Partial<Question>) => on_change({ ...question, ...patch });

	return (
		<div class="flex flex-col gap-3">
			<Field label={COPY.field.question_label}>
				<TextInput
					value={question.label}
					on_input={(label) => update({ label })}
					action={<IconButton label={COPY.action.delete_question} on_click={on_remove} />}
				/>
			</Field>

			<ChoiceInput
				label={COPY.field.question_type}
				value={question.into}
				on_change={(into) => update({ into: into as QuestionPlacement })}
				options={TYPE_OPTIONS}
				customizable={false}
			/>

			<OptionEditor
				values={question.options ?? []}
				on_change={(options) => update({ options })}
				long={question.into === 'block'}
				copy={OPTION_COPY}
			/>

			<div class="flex flex-wrap gap-2 narrow:px-inset">
				<Button disabled={!can_up} on_click={() => on_move(-1)}>
					{COPY.action.move_up}
				</Button>
				<Button disabled={!can_down} on_click={() => on_move(1)}>
					{COPY.action.move_down}
				</Button>
			</div>
		</div>
	);
}

// 新建问卷先在工作区里起草，保存后才进入目录；返回列表即放弃
export function NewSurveyEditorPage() {
	const [survey] = useState(
		() =>
			load_draft(NEW_SURVEY_ID) ??
			new_survey(COPY.survey.new_title, COPY.survey.new_description),
	);
	return <SurveyEditorPage survey={survey} is_new />;
}

// 问卷编辑器：改动先留在草稿里，保存才写入目录，返回列表则丢弃
export function SurveyEditorPage({ survey, is_new = false }: { survey: Survey; is_new?: boolean }) {
	const { add, replace } = use_surveys();
	const { navigate } = use_router();
	const draft_id = is_new ? NEW_SURVEY_ID : survey.id;
	const [draft, set_draft] = useState(() => load_draft(draft_id) ?? survey);

	useEffect(() => {
		save_draft(draft_id, draft);
	}, [draft, draft_id]);

	const leave = () => {
		clear_draft();
		navigate(SURVEYS_ROUTE);
	};

	const save = () => {
		clear_draft();
		if (is_new) add(draft);
		else replace(draft);
		navigate(SURVEYS_ROUTE);
	};

	return (
		<div class="flex flex-col gap-6">
			<PageHeader title={COPY.page.survey_editor} description={COPY.page.survey_editor_description} />

			<Panel title={COPY.section.view}>
				<div class="flex flex-col gap-4">
					<Field label={COPY.field.survey_name}>
						<TextInput
							value={draft.title}
							on_input={(title) => set_draft((prev) => ({ ...prev, title }))}
						/>
					</Field>
					<Field label={COPY.field.survey_description}>
						<TextInput
							value={draft.description}
							on_input={(description) => set_draft((prev) => ({ ...prev, description }))}
						/>
					</Field>
				</div>
			</Panel>

			{draft.questions.map((question, index) => (
				<Panel key={question.id}>
					<QuestionEditor
						question={question}
						can_up={index > 0}
						can_down={index < draft.questions.length - 1}
						on_change={(next) => set_draft((prev) => replace_question(prev, next))}
						on_remove={() => set_draft((prev) => remove_question(prev, question.id))}
						on_move={(by) => set_draft((prev) => move_question(prev, question.id, by))}
					/>
				</Panel>
			))}

			<AddButton on_click={() => set_draft((prev) => add_question(prev))}>
				{COPY.action.add_question}
			</AddButton>

			<ActionRow>
				<ConfirmButton confirm_label={COPY.action.confirm_discard} on_confirm={leave}>
					{COPY.action.back_to_surveys}
				</ConfirmButton>
				<Button variant="primary" on_click={save}>
					{COPY.action.save}
				</Button>
			</ActionRow>
		</div>
	);
}
