import { BlockEditor } from '../components/widgets/block_editor';
import { Field, Panel, TextInput } from '../components/ui';
import { new_block } from '../lib/card';
import { use_copy } from '../lib/locale';
import type { CardData, Patch } from '../lib/types';

// 描述：内容的尾部——文本块与页脚
export function DescribeStep({ data, patch }: { data: CardData; patch: Patch }) {
	const copy = use_copy();

	return (
		<>
			<Panel title={copy.section.blocks}>
				<BlockEditor
					blocks={data.blocks}
					on_change={(blocks) => patch({ blocks })}
					create={new_block}
					copy={{
						label: copy.field.block_label,
						text: copy.field.block_text,
						empty: copy.empty_blocks,
						add: copy.action.add_block,
						remove: copy.action.delete,
					}}
				/>
			</Panel>

			<Panel title={copy.section.footer}>
				<Field label={copy.field.footer_text}>
					<TextInput
						value={data.footer_text}
						on_input={(footer_text) => patch({ footer_text })}
						placeholder={copy.placeholder}
					/>
				</Field>
			</Panel>
		</>
	);
}
