import { Link, NavLink, useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { useInstallPrompt } from '../hooks/useInstallPrompt.js'

function Header() {
  const { count } = useCart()
  const { user, role, logout } = useAuth()
  const { canInstall, install } = useInstallPrompt()
  const navigate = useNavigate()

  async function handleLogout() {
    navigate('/', { replace: true })
    await logout()
  }

  return (
    <header className="header">
      <h1 className="logo">
        <Link to="/" className="logo-link">
          CampusEats
        </Link>
      </h1>

      <nav className="nav">
        <NavLink to="/" end>
          Vendors
        </NavLink>

        {role === 'vendor' && <NavLink to="/dashboard">Dashboard</NavLink>}
        {role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        {role === 'student' && <NavLink to="/become-vendor">Sell food</NavLink>}

        <NavLink to="/orders">
          My Orders
        </NavLink>

        <NavLink to="/cart" className="cart">
          Cart <span className="badge">{count}</span>
        </NavLink>

        {canInstall && (
          <button
            type="button"
            className="btn-install"
            onClick={install}
          >
            Install app
          </button>
        )}

        {user ? (
          <>
            <span className="user-name">
              Hi, {user.displayName || user.email}
              {role ? ` (${role})` : ''}
            </span>
            <button type="button" className="link" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
    </header>
  )
}

export default Header
