import { useState } from 'preact/hooks';

import { COPY } from '../lib/copy';
import { FOOTER_QUESTION_ID, TITLE_QUESTION_ID } from '../lib/survey/fixed';
import type { Answers, Survey } from '../lib/survey/types';
import { ChoiceInput } from '../components/widgets/choice_input';
import { Button, Panel, ActionRow } from '../components/ui';
import { PageHeader } from './page_header';

// 问卷页：当前内容的一份问卷式视图；答案只在这次答题期间存在，点完成才交回去
export function SurveyPage({
	survey,
	initial_answers,
	on_finish,
	on_exit,
}: {
	survey: Survey;
	initial_answers: Answers;
	on_finish: (answers: Answers) => void;
	on_exit: () => void;
}) {
	const [answers, set_answers] = useState<Answers>(() => ({ ...initial_answers }));

	const answer = (question_id: string, value: string) =>
		set_answers((prev) => ({ ...prev, [question_id]: value }));

	return (
		<div class="flex flex-col gap-6">
			<PageHeader
				title={survey.title || COPY.survey.untitled}
				description={COPY.page.survey_view_description}
			/>

			<Panel>
				<ChoiceInput
					label={COPY.field.title}
					value={answers[TITLE_QUESTION_ID] ?? ''}
					on_change={(value) => answer(TITLE_QUESTION_ID, value)}
					placeholder={COPY.placeholder}
				/>

				{survey.questions.map((question) => (
					<ChoiceInput
						key={question.id}
						label={question.label || COPY.survey.placeholder.question}
						long={question.into === 'block'}
						options={(question.options ?? []).map((option) => ({ value: option, label: option }))}
						value={answers[question.id] ?? ''}
						on_change={(value) => answer(question.id, value)}
						placeholder={COPY.placeholder}
					/>
				))}

				<ChoiceInput
					label={COPY.field.footer_text}
					value={answers[FOOTER_QUESTION_ID] ?? ''}
					on_change={(value) => answer(FOOTER_QUESTION_ID, value)}
					placeholder={COPY.placeholder}
				/>
			</Panel>

			<ActionRow>
				<Button on_click={on_exit}>{COPY.action.back_home}</Button>
				<Button variant="primary" on_click={() => on_finish(answers)}>
					{COPY.action.finish}
				</Button>
			</ActionRow>
		</div>
	);
}
