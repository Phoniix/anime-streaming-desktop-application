import { Outlet, Link, useLocation } from 'react-router-dom';
import './MainLayout.css';

export default function MainLayout() {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="main-layout">
      <nav className="main-layout__sidebar">
        <div className="main-layout__logo">
          <h1>Anime Stream</h1>
        </div>
        <ul className="main-layout__nav-list">
          <li>
            <Link
              to="/"
              className={`main-layout__nav-link ${isActive('/') ? 'main-layout__nav-link--active' : ''}`}
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/browse"
              className={`main-layout__nav-link ${isActive('/browse') ? 'main-layout__nav-link--active' : ''}`}
            >
              Browse
            </Link>
          </li>
          <li>
            <Link
              to="/search"
              className={`main-layout__nav-link ${isActive('/search') ? 'main-layout__nav-link--active' : ''}`}
            >
              Search
            </Link>
          </li>
          <li>
            <Link
              to="/test/consumet"
              className={`main-layout__nav-link ${isActive('/test/consumet') ? 'main-layout__nav-link--active' : ''}`}
            >
              🧪 Test Consumet
            </Link>
          </li>
        </ul>
      </nav>
      <main className="main-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
