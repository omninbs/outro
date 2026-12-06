import { useEffect, useState } from 'preact/hooks';

import { ChoiceInput } from '../components/widgets/choice_input';
import { OptionEditor } from '../components/widgets/option_editor';
import { use_copy } from '../lib/locale';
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
	ActionGroup,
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
	const copy = use_copy();
	const update = (patch: Partial<Question>) => on_change({ ...question, ...patch });

	// 题目类型只有两种：落到元数据还是文本块
	const type_options = [
		{ value: 'meta', label: copy.survey.type.meta },
		{ value: 'block', label: copy.survey.type.block },
	];

	return (
		<div class="flex flex-col gap-3">
			<Field label={copy.field.question_label}>
				<TextInput
					value={question.label}
					on_input={(label) => update({ label })}
					placeholder={copy.survey.placeholder.question}
					action={<IconButton label={copy.action.delete_question} on_click={on_remove} />}
				/>
			</Field>

			<ChoiceInput
				label={copy.field.question_type}
				value={question.into}
				on_change={(into) => update({ into: into as QuestionPlacement })}
				options={type_options}
				customizable={false}
				copy={copy.survey.choice}
			/>

			<OptionEditor
				values={question.options ?? []}
				on_change={(options) => update({ options })}
				long={question.into === 'block'}
				copy={{
					label: copy.field.question_options,
					value: copy.survey.option_hint,
					empty: copy.empty_options,
					add: copy.action.add_option,
					remove: copy.action.delete_option,
				}}
			/>

			<ActionGroup>
				<Button disabled={!can_up} on_click={() => on_move(-1)}>
					{copy.action.move_up}
				</Button>
				<Button disabled={!can_down} on_click={() => on_move(1)}>
					{copy.action.move_down}
				</Button>
			</ActionGroup>
		</div>
	);
}

// 新建问卷先在工作区里起草，保存后才进入目录；返回列表即放弃
export function NewSurveyEditorPage() {
	const [survey] = useState(() => load_draft(NEW_SURVEY_ID) ?? new_survey(''));
	return <SurveyEditorPage survey={survey} is_new />;
}

// 问卷编辑器：改动先留在草稿里，保存才写入目录，返回列表则丢弃
export function SurveyEditorPage({ survey, is_new = false }: { survey: Survey; is_new?: boolean }) {
	const { add, replace } = use_surveys();
	const { navigate } = use_router();
	const copy = use_copy();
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
			<PageHeader title={copy.page.survey_editor} description={copy.page.survey_view_description} />

			<Panel title={copy.section.view}>
				<div class="flex flex-col gap-4">
					<Field label={copy.field.survey_name}>
						<TextInput
							value={draft.title}
							on_input={(title) => set_draft((prev) => ({ ...prev, title }))}
							placeholder={copy.survey.placeholder.title}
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
				{copy.action.add_question}
			</AddButton>

			<ActionRow>
				<ConfirmButton
					confirm_label={copy.action.confirm_discard}
					confirm_hint={copy.action.confirming}
					on_confirm={leave}
				>
					{copy.action.back_to_surveys}
				</ConfirmButton>
				<Button variant="primary" on_click={save}>
					{copy.action.save}
				</Button>
			</ActionRow>
		</div>
	);
}
