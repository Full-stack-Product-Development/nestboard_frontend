import { Building2, LogOut, User as UserIcon } from "lucide-react"
import { NavLink } from "react-router"
import { useAuth } from "../auth/AuthProvider"

export type NavbarLink = {
  label: string
  to: string
}

type NavbarProps = {
  links: NavbarLink[]
}

export function Navbar({ links }: NavbarProps) {
  const { isSignedIn, isAdmin, user, logout } = useAuth()

  return (
    <div className="absolute top-0 right-0 left-0 z-50 px-4 pt-4">
      <nav
        className={`flex items-center justify-between rounded-full px-5 py-3 transition-colors ${
          isAdmin ? "bg-blue-600/90 shadow-md" : "bg-orange-500/90 shadow-md"
        }`}
      >
        {/* Logo */}
        <NavLink to="/">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20">
              <Building2 className="h-5 w-5 text-white" />
            </div>

            <span className="text-lg font-semibold tracking-wide text-white">
              NestBoard
            </span>
          </div>
        </NavLink>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {links.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                [
                  "text-sm font-medium rounded-full px-4 py-1.5 transition-all duration-200",
                  isActive
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-white/80 hover:bg-white/10 hover:text-white",
                ].join(" ")
              }
            >
              {label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                isActive
                  ? "text-sm font-semibold rounded-full bg-white px-4 py-1.5 text-gray-900 shadow-sm"
                  : "text-sm font-semibold px-4 py-1.5 text-white/80 transition-colors hover:text-white"
              }
            >
              Admin Dashboard
            </NavLink>
          )}
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {!isSignedIn ? (
            <NavLink
              to="/sign-in"
              className="text-sm font-semibold rounded-full bg-white px-5 py-2 text-gray-800 transition-colors hover:bg-white/90 shadow-sm"
            >
              Sign in
            </NavLink>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-white">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                    <UserIcon className="h-4 w-4 text-white" />
                  </div>
                )}
                <span className="text-xs font-medium max-w-[100px] truncate">
                  {user?.displayName || user?.email}
                </span>
              </div>
              <button
                onClick={logout}
                title="Sign Out"
                className="flex items-center gap-1 text-xs font-semibold rounded-full bg-white/20 px-3 py-1.5 text-white transition-colors hover:bg-white/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}

