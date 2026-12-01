import { createContext } from 'preact';
import type { ComponentChildren } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useState } from 'preact/hooks';

import { load_surveys, save_surveys } from './archive';
import type { Survey } from './types';

type SurveyValue = {
	surveys: Survey[];
	add: (survey: Survey) => void;
	replace: (survey: Survey) => void;
	remove: (id: string) => void;
};

const SURVEY_CONTEXT = createContext<SurveyValue>({
	surveys: [],
	add: () => {},
	replace: () => {},
	remove: () => {},
});

// 问卷目录的状态：内置与自定义同在一张表里，读写与首次种子都在 archive 里
export function SurveyProvider({ children }: { children: ComponentChildren }) {
	const [surveys, set_surveys] = useState<Survey[]>(load_surveys);

	// 立即写入：新建、改题、删除都在下一帧之前落到存档
	useEffect(() => {
		save_surveys(surveys);
	}, [surveys]);

	const add = useCallback((survey: Survey) => {
		set_surveys((prev) => (prev.some((item) => item.id === survey.id) ? prev : [...prev, survey]));
	}, []);

	const replace = useCallback((survey: Survey) => {
		set_surveys((prev) => prev.map((item) => (item.id === survey.id ? survey : item)));
	}, []);

	const remove = useCallback((id: string) => {
		set_surveys((prev) => prev.filter((item) => item.id !== id));
	}, []);

	const value = useMemo(() => ({ surveys, add, replace, remove }), [surveys, add, replace, remove]);

	return <SURVEY_CONTEXT.Provider value={value}>{children}</SURVEY_CONTEXT.Provider>;
}

export function use_surveys() {
	return useContext(SURVEY_CONTEXT);
}
