import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
    Users,
    Calendar,
    BookOpen,
    Settings,
    LayoutDashboard,
    LogOut,
    Moon,
    Sun,
    ClipboardList
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { useAuth } from '@/hooks/AuthProvider';

interface SidebarProps {
    children?: React.ReactNode;
}

const SidebarItem = ({ icon: Icon, label, path }: { icon: any, label: string, path: string }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const isActive = location.pathname === path;

    return (
        <button
            onClick={() => navigate(path)}
            className={cn(
                "flex items-center w-full gap-3 px-4 py-3 text-sm font-medium transition-colors rounded-lg",
                isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
        >
            <Icon className="w-5 h-5" />
            {label}
        </button>
    )
}

export default function Layout({ children }: SidebarProps) {
    const { theme, setTheme } = useTheme();
    const { user } = useAuth();
    const navigate = useNavigate();

    const role = user?.role || 'student';

    // Define role-based menus
    const menus = {
        admin: [
            { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
            { label: 'Users', icon: Users, path: '/users' },
            { label: 'Timetables', icon: Calendar, path: '/timetables' },
            { label: 'Audit Logs', icon: ClipboardList, path: '/audit-logs' },
            { label: 'Settings', icon: Settings, path: '/settings' },
        ],
        teacher: [
            { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
            { label: 'Subjects', icon: BookOpen, path: '/subjects' },
            { label: 'Timetable', icon: Calendar, path: '/timetable' },
        ],
        student: [
            { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
            { label: 'Timetable', icon: Calendar, path: '/timetable' },
        ],
        parent: [
            { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        ]
    };

    const currentMenu = menus[role as keyof typeof menus] || menus.student;

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 border-r bg-card flex flex-col">
                <div className="p-6 border-b">
                    <h1 className="text-2xl font-bold text-primary">SchoolFlow</h1>
                    <span className="text-xs text-muted-foreground capitalize">Role: {role}</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {currentMenu.map((item) => (
                        <SidebarItem key={item.path} {...item} />
                    ))}
                </nav>

                <div className="p-4 border-t space-y-2">
                    <button
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        className="flex items-center w-full gap-3 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        Toggle Theme
                    </button>
                    <button
                        onClick={() => navigate('/login')}
                        className="flex items-center w-full gap-3 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg"
                    >
                        <LogOut className="w-5 h-5" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-slate-50/30 dark:bg-background">
                {children}
            </main>
        </div>
    );
}
