import { render } from 'preact';

import { App } from './app';
import { LocaleProvider } from './lib/locale';
import { RouterProvider } from './lib/router';
import { CardProvider } from './lib/store';
import { SurveyProvider } from './lib/survey/store';
import './style.css';

render(
	<LocaleProvider>
		<RouterProvider>
			<CardProvider>
				<SurveyProvider>
					<App />
				</SurveyProvider>
			</CardProvider>
		</RouterProvider>
	</LocaleProvider>,
	document.getElementById('app')!,
);
