import { MetaEditor } from '../components/widgets/meta_editor';
import { Field, Panel, TextInput } from '../components/ui';
import { new_meta_item } from '../lib/card';
import { use_copy } from '../lib/locale';
import type { CardData, Patch } from '../lib/types';

// 摘要：内容的头部——标题与元数据；文本块与页脚归「描述」那一步
export function SummaryStep({ data, patch }: { data: CardData; patch: Patch }) {
	const copy = use_copy();

	return (
		<>
			<Panel title={copy.section.title}>
				<Field label={copy.field.title}>
					<TextInput
						value={data.title}
						on_input={(title) => patch({ title })}
						placeholder={copy.placeholder}
					/>
				</Field>
			</Panel>

			<Panel title={copy.section.meta}>
				<MetaEditor
					items={data.meta}
					on_change={(meta) => patch({ meta })}
					create={new_meta_item}
					copy={{
						label: copy.field.meta_label,
						value: copy.field.meta_value,
						empty: copy.empty_meta,
						add: copy.action.add_meta,
						remove: copy.action.delete,
					}}
				/>
			</Panel>
		</>
	);
}
