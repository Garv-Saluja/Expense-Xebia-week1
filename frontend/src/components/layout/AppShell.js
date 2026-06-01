import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell({ children, title, subtitle, actions }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main-content">
        <Topbar
          title={title}
          subtitle={subtitle}
          actions={actions}
          onMenuToggle={() => setMobileOpen(o => !o)}
        />
        <div className="page-content fade-in">
          {children}
        </div>
      </div>
    </div>
  );
}
