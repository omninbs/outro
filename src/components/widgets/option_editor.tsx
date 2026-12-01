import { AddButton, Field, IconButton, TextArea, TextInput } from '../ui';

// 默认选项列表：一条一行，行尾删除，末尾添加；文本块的长选项用多行框
export function OptionEditor({
	values,
	on_change,
	long,
	copy,
}: {
	values: string[];
	on_change: (values: string[]) => void;
	long?: boolean;
	copy: { label: string; value: string; empty: string; add: string; remove: string };
}) {
	const replace = (index: number, value: string) =>
		on_change(values.map((item, at) => (at === index ? value : item)));
	const remove = (index: number) => on_change(values.filter((_, at) => at !== index));
	const add = () => on_change([...values, '']);
	const empty = values.length === 0 ? copy.empty : undefined;

	return (
		<Field label={copy.label} group>
			<div class="flex flex-col gap-2">
				{values.map((value, index) => {
					const action = <IconButton label={copy.remove} on_click={() => remove(index)} />;

					return long ? (
						<TextArea
							key={index}
							value={value}
							on_input={(next) => replace(index, next)}
							placeholder={copy.value}
							action={action}
						/>
					) : (
						<TextInput
							key={index}
							value={value}
							on_input={(next) => replace(index, next)}
							placeholder={copy.value}
							action={action}
						/>
					);
				})}

				<AddButton empty={empty} on_click={add}>
					{copy.add}
				</AddButton>
			</div>
		</Field>
	);
}
