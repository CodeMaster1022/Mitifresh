import React from 'react';
import ReactDOM from 'react-dom/client';
import LoadingPage from './loading-page.tsx';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <LoadingPage />
  </React.StrictMode>
);
