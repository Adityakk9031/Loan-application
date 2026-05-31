import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Apply     from './pages/Apply';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <>
      <nav className="navbar">
        <span className="navbar-brand">Vitto Loan Portal</span>
        <NavLink to="/apply"     className={({ isActive }) => isActive ? 'active' : ''}>Apply</NavLink>
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink>
      </nav>

      <Routes>
        <Route path="/"          element={<Navigate to="/apply" replace />} />
        <Route path="/apply"     element={<Apply />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </>
  );
}
