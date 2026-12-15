require('./bootstrap');

import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';

const rootEl = document.getElementById('app');
if (rootEl) {
    ReactDOM.render(<App />, rootEl);
}
