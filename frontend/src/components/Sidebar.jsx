import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/',        icon: '⊞',  label: 'Dashboard'   },
  { to: '/new',     icon: '+',  label: 'New Job'      },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo">
          <div className="logo-icon">⚡</div>
          <span>ResumeAI</span>
          <span className="logo-tag">Beta</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-section-label">Navigation</span>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <span className="nav-section-label" style={{ marginTop: 16 }}>Resources</span>
        <a
          href="http://localhost:8000/docs"
          target="_blank"
          rel="noreferrer"
          className="nav-link"
        >
          <span className="nav-icon">⎋</span>
          API Docs
        </a>
      </nav>

      <div className="sidebar-footer">
        Powered by Gemini 1.5 Flash
      </div>
    </aside>
  );
}
