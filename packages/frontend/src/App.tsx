import { useState, useEffect } from 'react';
import './App.css';

interface HealthStatus {
  status: string;
  timestamp: string;
  uptime: number;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const cards = [
  {
    icon: '⚛️',
    title: 'React + TypeScript',
    desc: 'Modern frontend with React 18, TypeScript, and Vite for blazing-fast HMR.',
  },
  {
    icon: '⚡',
    title: 'Express API',
    desc: 'Type-safe REST API with Express, Prisma ORM, and PostgreSQL.',
  },
  {
    icon: '📦',
    title: 'Monorepo Workspace',
    desc: 'Shared types and utilities across packages using npm workspaces.',
  },
  {
    icon: '🐳',
    title: 'Docker Ready',
    desc: 'Containerized development and production environments with Docker Compose.',
  },
];

function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState(false);

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch(`${API_URL}/api/health`);
        const json: ApiResponse<HealthStatus> = await res.json();
        if (json.success && json.data) {
          setHealth(json.data);
          setHealthError(false);
        } else {
          setHealthError(true);
        }
      } catch {
        setHealthError(true);
      }
    }

    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <svg
          className="app-logo"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="100" height="100" rx="20" fill="url(#gradient)" />
          <path
            d="M30 65 L50 35 L70 65"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="45" r="4" fill="white" />
          <defs>
            <linearGradient id="gradient" x1="0" y1="0" x2="100" y2="100">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
        </svg>
        <h1 className="app-title">MSPL-Core</h1>
        <p className="app-subtitle">
          Production-ready full-stack monorepo scaffold &mdash; build something great.
        </p>
      </header>

      <div className="app-status">
        <span className={`app-status-dot ${healthError ? 'error' : health ? 'healthy' : ''}`} />
        <span>
          {healthError
            ? 'Backend unavailable'
            : health
              ? `API healthy (uptime: ${Math.floor(health.uptime)}s)`
              : 'Checking API status...'}
        </span>
      </div>

      <div className="app-cards">
        {cards.map((card) => (
          <div key={card.title} className="app-card">
            <div className="app-card-icon">{card.icon}</div>
            <h3 className="app-card-title">{card.title}</h3>
            <p className="app-card-desc">{card.desc}</p>
          </div>
        ))}
      </div>

      <footer className="app-footer">
        <p>
          Built with{' '}
          <a href="https://react.dev" target="_blank" rel="noopener noreferrer">
            React
          </a>
          ,{' '}
          <a href="https://expressjs.com" target="_blank" rel="noopener noreferrer">
            Express
          </a>
          , and{' '}
          <a href="https://www.prisma.io" target="_blank" rel="noopener noreferrer">
            Prisma
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
