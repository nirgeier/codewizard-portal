"use client";

import { useState } from "react";

/**
 * Collapsible course sidebar: starts closed behind a menu pill button so the
 * content takes the full width; clicking the button opens the nav.
 */
export function CourseShell({
  children,
  sidebar,
}: {
  children: React.ReactNode;
  sidebar: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`course-shell${open ? " is-open" : ""}`}>
      <div className="sidebar-row">
        <button
          type="button"
          className="sidebar-toggle"
          aria-expanded={open}
          aria-controls="course-sidenav"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          title={open ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sidebar-toggle-icon" aria-hidden="true">
            {open ? (
              /* X icon */
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              /* hamburger icon */
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2 4h12M2 8h12M2 12h8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </span>
          <span className="sidebar-toggle-label">
            {open ? "Hide menu" : "All labs"}
          </span>
        </button>
      </div>
      <div className="layout">
        <nav className="sidebar-wrap" id="course-sidenav" hidden={!open}>
          {sidebar}
        </nav>
        <div className="course-body">{children}</div>
      </div>
    </div>
  );
}