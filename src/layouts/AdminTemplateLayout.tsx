import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { Icon } from '@/features/admin/components/AdminPrimitives'

const navigation = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/users', label: 'Users', icon: 'group' },
  { to: '/admin/taxonomy', label: 'Taxonomy', icon: 'account_tree' },
  { to: '/admin/destinations', label: 'Destinations', icon: 'pin_drop' },
  { to: '/admin/settings', label: 'System Settings', icon: 'settings' },
]

export function AdminTemplateLayout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const activeLabel = navigation.find((item) => item.to === location.pathname || (!item.end && location.pathname.startsWith(`${item.to}/`)))?.label ?? 'Admin Console'
  return <div className="stitch-admin-shell"><aside className={`stitch-sidebar ${open ? 'is-open' : ''}`}><div className="stitch-brand"><span className="stitch-mark"><Icon>travel_explore</Icon></span><div><b>VOYARA</b><small>ADMIN CONSOLE</small></div><button onClick={() => setOpen(false)}><Icon>close</Icon></button></div><nav><p>OPERATIONS</p>{navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)}><Icon>{item.icon}</Icon>{item.label}</NavLink>)}<p className="stitch-nav-divider">PLATFORM MODULES</p><span className="stitch-nav-disabled"><Icon>badge</Icon>Tour Guides</span><span className="stitch-nav-disabled"><Icon>directions_transit</Icon>Transportation</span><span className="stitch-nav-disabled"><Icon>smart_toy</Icon>AI Management</span></nav><footer><span>ER</span><div><b>Elena Rostova</b><small>Lead Admin</small></div><Icon>logout</Icon></footer></aside><div className="stitch-shell-content"><header className="stitch-topbar"><div><button className="stitch-menu" onClick={() => setOpen(true)}><Icon>menu</Icon></button><Icon>admin_panel_settings</Icon><span>Admin Console</span><i>/</i><b>{activeLabel}</b></div><div><Link to="/" className="stitch-back"><Icon>open_in_new</Icon>Back to live site</Link><button className="stitch-language"><Icon>language</Icon>EGP · EN</button><button className="stitch-notification"><Icon>notifications</Icon><em /></button><span className="stitch-avatar">ER</span></div></header><main className="stitch-main"><Outlet /></main></div></div>
}
