import { useState } from 'react';
import ClientView from './components/ClientView';
import AdminView from './components/AdminView';
import './App.css';

export default function App() {
  const [mode, setMode] = useState('client');

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span>🧋</span>
          <div>
            <strong>Kha Milk Tea Store</strong>
            <small>Microservices Lab 03 • ReactJS + Spring Boot</small>
          </div>
        </div>
        <nav className="nav-switch">
          <button
            className={mode === 'client' ? 'active' : ''}
            onClick={() => setMode('client')}
          >
            🛍️ Đặt món (Client)
          </button>
          <button
            className={mode === 'admin' ? 'active' : ''}
            onClick={() => setMode('admin')}
          >
            ⚙️ Quản trị (Admin CRUD)
          </button>
        </nav>
      </header>

      <main className="main-content">
        {mode === 'client' ? <ClientView /> : <AdminView />}
      </main>
    </div>
  );
}
