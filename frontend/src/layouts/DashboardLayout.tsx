import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuthStore } from '../store/authStore';
import { Slash } from 'lucide-react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface LayoutProps {
    children: React.ReactNode;
}

const DashboardLayout: React.FC<LayoutProps> = ({ children }) => {
    const location = useLocation();
    const user = useAuthStore((state) => state.user);

    // Generate breadcrumbs from path
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const getBreadcrumbName = (segment: string) => {
        const map: Record<string, string> = {
            dashboard: 'Workspace Home',
            files: 'File Manager',
            company: 'Company Overview',
            settings: 'Settings',
            sources: 'Data Sources',
            pipelines: 'Pipelines',
            datasets: 'Datasets',
            visualizations: 'Visualizations',
            dashboards: 'Dashboards',
            users: 'User Management',
        };
        return map[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    return (
        <div className="flex h-screen bg-zinc-50 overflow-hidden font-sans text-zinc-900 selection:bg-zinc-200 selection:text-zinc-900">
            <Sidebar />
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0 opacity-50" />

                {/* Top Context Bar */}
                <header className="h-14 border-b border-zinc-200 bg-white/80 backdrop-blur-sm flex items-center px-6 gap-4 sticky top-0 z-40">
                    <div className="flex items-center text-xs font-medium text-zinc-500">
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors">
                                        <div className="w-5 h-5 rounded-md bg-zinc-100 flex items-center justify-center border border-zinc-200">
                                            <span className="font-bold text-[10px] text-zinc-900">{user?.company?.name?.charAt(0) || 'C'}</span>
                                        </div>
                                        <span>{user?.company?.name || 'Company'}</span>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator>
                                    <Slash className="opacity-30" />
                                </BreadcrumbSeparator>
                                <BreadcrumbItem>
                                    <BreadcrumbLink className="text-zinc-500 hover:text-zinc-900 transition-colors">
                                        Digital Twin
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                {pathSegments.map((segment, index) => (
                                    <React.Fragment key={segment}>
                                        <BreadcrumbSeparator>
                                            <Slash className="opacity-30" />
                                        </BreadcrumbSeparator>
                                        <BreadcrumbItem>
                                            <BreadcrumbPage className={index === pathSegments.length - 1 ? "font-semibold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded-md" : ""}>
                                                {getBreadcrumbName(segment)}
                                            </BreadcrumbPage>
                                        </BreadcrumbItem>
                                    </React.Fragment>
                                ))}
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </header>

                <main className="flex-1 overflow-auto relative z-10">
                    <div className="max-w-[1600px] mx-auto p-6 md:p-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
