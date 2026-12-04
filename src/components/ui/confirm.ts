import { useEffect, useState } from 'preact/hooks';

// 危险动作的二次确认：第一下只翻成确认态，第二下才执行，失焦或超时自己退回
export function use_confirm(on_confirm: () => void, timeout_ms = 3000) {
	const [confirming, set_confirming] = useState(false);

	useEffect(() => {
		if (!confirming) return;
		const timer = setTimeout(() => set_confirming(false), timeout_ms);
		return () => clearTimeout(timer);
	}, [confirming, timeout_ms]);

	const trigger = () => {
		if (!confirming) {
			set_confirming(true);
			return;
		}
		set_confirming(false);
		on_confirm();
	};

	return { confirming, trigger, reset: () => set_confirming(false) };
}
