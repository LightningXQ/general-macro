import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import DropdownWindow from './components/DropdownWindow';
import './style.css';

const isDropdownRoute = window.location.hash.includes('dropdown');

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        {isDropdownRoute ? <DropdownWindow /> : <App />}
    </React.StrictMode>
);
