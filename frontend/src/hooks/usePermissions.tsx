import { useMemo } from 'react';
import { useAuthStore } from '../store/authStore';

/**
 * Hook to check if the current user has specific permissions.
 */
export const usePermissions = () => {
    const user = useAuthStore((state) => state.user);

    // Flatten permissions from user -> role -> permissions
    const userPermissions = useMemo(() => {
        if (!user || !user.role || !user.role.permissions) {
            return new Set<string>();
        }
        return new Set(user.role.permissions.map((p: any) => p.name));
    }, [user]);

    /**
     * Check if user has all required permissions
     */
    const hasPermission = (required: string | string[]) => {
        if (!required) return true;
        const requiredArray = Array.isArray(required) ? required : [required];
        return requiredArray.every(p => userPermissions.has(p));
    };

    /**
     * Check if user has at least one of the permissions
     */
    const hasAnyPermission = (required: string[]) => {
        if (!required || required.length === 0) return true;
        return required.some(p => userPermissions.has(p));
    };

    return {
        permissions: Array.from(userPermissions),
        hasPermission,
        hasAnyPermission,
        role: user?.role?.name,
        isAdmin: user?.role?.name === 'Admin'
    };
};

/**
 * Component to conditionally render children based on user permissions.
 */
interface PermissionGuardProps {
    permissions?: string | string[];
    anyPermission?: string[];
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
    permissions,
    anyPermission,
    fallback = null,
    children
}) => {
    const { hasPermission, hasAnyPermission } = usePermissions();

    const allowed = permissions
        ? hasPermission(permissions)
        : anyPermission
            ? hasAnyPermission(anyPermission)
            : true;

    if (!allowed) return <>{ fallback } </>;
    return <>{ children } </>;
};
