import { useState, useEffect } from 'react';
import TaskBoard from './components/TaskBoard';
import './App.css';

function App() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-left">
          <img src="/logo.svg" alt="Logo" className="app-logo" />
          <h1>Refo's Asuna Board</h1>
        </div>
        <button className="dark-mode-btn" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </header>
      <main className="main-content">
        <TaskBoard />
      </main>
    </div>
  );
}

export default App;
