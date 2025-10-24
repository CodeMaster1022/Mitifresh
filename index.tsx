import React from 'react';
import ReactDOM from 'react-dom/client';
import LoadingPage from './loading-page';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
	<React.StrictMode>
		<LoadingPage />
	</React.StrictMode>
);
