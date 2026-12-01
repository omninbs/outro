import { render } from 'preact';

import { App } from './app';
import { RouterProvider } from './lib/router';
import { CardProvider } from './lib/store';
import { SurveyProvider } from './lib/survey/store';
import './style.css';

render(
	<RouterProvider>
		<CardProvider>
			<SurveyProvider>
				<App />
			</SurveyProvider>
		</CardProvider>
	</RouterProvider>,
	document.getElementById('app')!,
);
