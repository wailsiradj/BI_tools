import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface AccessDeniedProps {
    title?: string;
    message?: string;
    onGoBack?: () => void;
}

const AccessDenied: React.FC<AccessDeniedProps> = ({
    title = "Access Denied",
    message = "You don't have the required permissions to access this page or resource. Please contact your administrator if you believe this is an error.",
    onGoBack
}) => {
    const navigate = useNavigate();

    const handleGoBack = () => {
        if (onGoBack) {
            onGoBack();
        } else {
            navigate(-1);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center animate-in fade-in zoom-in duration-300">
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-destructive/10 blur-3xl rounded-full scale-150" />
                <div className="relative p-6 bg-background border border-destructive/20 rounded-2xl shadow-2xl backdrop-blur-sm">
                    <ShieldAlert className="w-16 h-16 text-destructive animate-pulse" />
                    <Lock className="absolute -bottom-1 -right-1 w-6 h-6 text-muted-foreground bg-background rounded-full p-1 border" />
                </div>
            </div>

            <h1 className="text-3xl font-bold tracking-tight mb-3 text-foreground">
                {title}
            </h1>

            <p className="text-muted-foreground max-w-md mb-10 leading-relaxed">
                {message}
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
                <Button
                    variant="outline"
                    onClick={handleGoBack}
                    className="px-8 py-6 rounded-xl hover:bg-secondary/80 transition-all duration-200 group"
                >
                    <ArrowLeft className="mr-2 w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Go Back
                </Button>

                <Button
                    variant="default"
                    className="px-8 py-6 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all duration-200"
                    onClick={() => window.location.href = 'mailto:admin@bi-platform.com'}
                >
                    <LifeBuoy className="mr-2 w-4 h-4" />
                    Request Access
                </Button>
            </div>

            <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl w-full">
                <div className="p-4 rounded-xl border border-border/50 bg-card/30">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Role Based</div>
                    <p className="text-sm text-muted-foreground">Access is restricted by your system role.</p>
                </div>
                <div className="p-4 rounded-xl border border-border/50 bg-card/30">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Workspace</div>
                    <p className="text-sm text-muted-foreground">Some content requires workspace assignments.</p>
                </div>
                <div className="p-4 rounded-xl border border-border/50 bg-card/30">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Security</div>
                    <p className="text-sm text-muted-foreground">End-to-end encrypted permission checks.</p>
                </div>
            </div>
        </div>
    );
};

export default AccessDenied;
