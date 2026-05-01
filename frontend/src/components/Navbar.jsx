import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="container navbar__inner">
        <Link to="/dashboard" className="navbar__logo" style={{ textDecoration: "none" }}>
          Task<span>Flow</span>
        </Link>

        {user && (
          <div className="navbar__actions">
            <span style={{ fontSize: "0.85rem", color: "var(--clr-text-muted)" }}>
              {user.name}
            </span>
            {isAdmin && <span className="badge badge--admin">Admin</span>}
            {isAdmin && (
              <Link to="/admin">
                <button className="btn btn-ghost btn-sm">Admin Panel</button>
              </Link>
            )}
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
