import { useEffect, useMemo, useState, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import Pagination from '../../../components/common/Pagination';
import SearchInput from '../../../components/common/SearchInput';
import { useAssignUserPermissions, useModules, useResources, useUserPermissions } from '../../../hooks/useIAM';

type UserOverridesLocationState = {
  returnTo?: string;
  userName?: string;
};

type OverrideType = 'ALLOW' | 'DENY' | 'INHERIT';

type OverrideRow = {
  permissionId: string;
  permissionCode: string;
  permissionName: string;
  resourceName: string;
  actionName: string;
  sourceRoles?: string[];
  overrideType: OverrideType;
  reason?: string;
  createdAt?: string;
};

export default function UserOverrides() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const routeState = (location.state as UserOverridesLocationState | undefined) ?? {};
  const queryClient = useQueryClient();

  // Debug: Log extracted userId
  console.log('[UserOverridesPage] Extracted userId:', userId);

  // Create ref for search input
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Initialize state from URL params
  const [searchInput, setSearchInput] = useState(() => searchParams.get('keyword') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(() => searchParams.get('keyword') || '');
  const [moduleFilter, setModuleFilter] = useState(() => searchParams.get('moduleFilter') || 'ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(7);
  const [savedOverrides, setSavedOverrides] = useState<Record<string, OverrideType>>({});
  const [draftOverrides, setDraftOverrides] = useState<Record<string, OverrideType>>({});
  const [recentlyUpdated, setRecentlyUpdated] = useState<Set<string>>(new Set());

  // Debounce search input to applied term (500ms delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchInput.trim();
      if (normalized !== appliedSearchTerm) {
        setAppliedSearchTerm(normalized);
        setCurrentPage(1);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput, appliedSearchTerm]);

  // Sync applied search term and module filter to URL query params
  useEffect(() => {
    const newParams = new URLSearchParams();
    if (appliedSearchTerm) {
      newParams.set('keyword', appliedSearchTerm);
    }
    if (moduleFilter && moduleFilter !== 'ALL') {
      newParams.set('moduleFilter', moduleFilter);
    }
    setSearchParams(newParams, { replace: true });
  }, [appliedSearchTerm, moduleFilter, setSearchParams]);

  // Build filter params for display (with search + module filter)
  const filterParams = {
    keyword: appliedSearchTerm || undefined,
    moduleFilter: moduleFilter !== 'ALL' ? moduleFilter : undefined,
  };

  // For display - fetch filtered permissions based on search + module filter
  const { data: overview, isLoading, error } = useUserPermissions(userId ?? '', filterParams);
  
  // For saving - fetch ALL permissions (NO filtering by keyword or module)
  // Must not include keyword or moduleFilter keys to ensure backend returns all permissions for saving
  const { data: allOverview } = useUserPermissions(userId ?? '', {});
  
  const assignUserPermissionsMutation = useAssignUserPermissions();

  // Focus search input after data loading completes
  useEffect(() => {
    if (!isLoading) {
      searchInputRef.current?.focus();
    }
  }, [isLoading]);

  const userName = overview?.userName ?? routeState.userName ?? 'User';
  const returnTo = routeState.returnTo ?? '/iam/roles';

  const rows = useMemo<OverrideRow[]>(() => {
    const inherited = (overview?.inheritedPermissions ?? []).map((permission) => ({
      permissionId: permission.permissionId,
      permissionCode: permission.permissionCode,
      permissionName: permission.permissionName,
      resourceName: permission.resourceName,
      actionName: permission.actionName,
      sourceRoles: permission.sourceRoles,
      overrideType: 'INHERIT' as const,
    }));

    const overridden = (overview?.overriddenPermissions ?? []).map((permission) => ({
      permissionId: permission.permissionId,
      permissionCode: permission.permissionCode,
      permissionName: permission.permissionName,
      resourceName: permission.resourceName,
      actionName: permission.actionName,
      overrideType: permission.overrideType as OverrideType,
      reason: permission.reason,
      createdAt: permission.createdAt,
    }));

    const merged = new Map<string, OverrideRow>();
    inherited.forEach((row) => merged.set(row.permissionId, row));
    overridden.forEach((row) => merged.set(row.permissionId, row));
    return [...merged.values()];
  }, [overview]);

  // All rows for saving (unfiltered by module)
  const allRows = useMemo<OverrideRow[]>(() => {
    const inherited = (allOverview?.inheritedPermissions ?? []).map((permission) => ({
      permissionId: permission.permissionId,
      permissionCode: permission.permissionCode,
      permissionName: permission.permissionName,
      resourceName: permission.resourceName,
      actionName: permission.actionName,
      sourceRoles: permission.sourceRoles,
      overrideType: 'INHERIT' as const,
    }));

    const overridden = (allOverview?.overriddenPermissions ?? []).map((permission) => ({
      permissionId: permission.permissionId,
      permissionCode: permission.permissionCode,
      permissionName: permission.permissionName,
      resourceName: permission.resourceName,
      actionName: permission.actionName,
      overrideType: permission.overrideType as OverrideType,
      reason: permission.reason,
      createdAt: permission.createdAt,
    }));

    const merged = new Map<string, OverrideRow>();
    inherited.forEach((row) => merged.set(row.permissionId, row));
    overridden.forEach((row) => merged.set(row.permissionId, row));
    return [...merged.values()];
  }, [allOverview]);

  useEffect(() => {
    // Initialize from allRows (ALL permissions) to preserve all previous overrides
    const initialOverrides = allRows.reduce<Record<string, OverrideType>>((accumulator, row) => {
      accumulator[row.permissionId] = row.overrideType;
      return accumulator;
    }, {});

    setSavedOverrides(initialOverrides);
    setDraftOverrides(initialOverrides);
  }, [allRows, userId]);

  const { data: resources = [] } = useResources();

  const { data: modules = [] } = useModules();

  const availableModules = useMemo(() => {
    const moduleNames = modules.map((module) => module.name).filter(Boolean);
    return ['ALL', ...moduleNames];
  }, [modules]);

  const resourceModuleMap = useMemo(() => {
    const map = new Map<string, string>();
    resources.forEach((r: any) => {
      if (r.name) map.set(r.name.trim().toLowerCase(), (r.moduleName ?? r.module?.name ?? '').trim());
    });
    return map;
  }, [resources]);

  // Filter is now done on backend when params change, so use rows directly
  const filteredRows = useMemo(() => {
    return rows;
  }, [rows]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredRows.length / pageSize));
  }, [filteredRows.length, pageSize]);

  const paginatedRows = useMemo(() => {
    // Sort by override status: ALLOW/DENY first, then INHERIT
    let sorted = [...filteredRows];
    sorted.sort((a, b) => {
      // Get the current override types (draft values)
      const aOverride = draftOverrides[a.permissionId] ?? a.overrideType;
      const bOverride = draftOverrides[b.permissionId] ?? b.overrideType;
      
      // First, prioritize overridden permissions (ALLOW/DENY) over inherited
      const aIsOverridden = aOverride !== 'INHERIT';
      const bIsOverridden = bOverride !== 'INHERIT';
      if (aIsOverridden && !bIsOverridden) return -1;
      if (!aIsOverridden && bIsOverridden) return 1;
      
      // Second, within same override type, prioritize recently updated
      const aIsRecent = recentlyUpdated.has(a.permissionId);
      const bIsRecent = recentlyUpdated.has(b.permissionId);
      if (aIsRecent && !bIsRecent) return -1;
      if (!aIsRecent && bIsRecent) return 1;
      
      return 0;
    });
    
    const startIndex = (currentPage - 1) * pageSize;
    return sorted.slice(startIndex, startIndex + pageSize);
  }, [currentPage, filteredRows, pageSize, draftOverrides, recentlyUpdated]);

  const dirty = useMemo(() => {
    const currentEntries = Object.entries(draftOverrides);
    if (currentEntries.length !== Object.keys(savedOverrides).length) {
      return true;
    }

    return currentEntries.some(([permissionId, overrideType]) => savedOverrides[permissionId] !== overrideType);
  }, [draftOverrides, savedOverrides]);

  const totalCount = rows.length;
  const pendingChangeCount = rows.reduce((count, row) => {
    return count + ((draftOverrides[row.permissionId] ?? 'INHERIT') !== (savedOverrides[row.permissionId] ?? 'INHERIT') ? 1 : 0);
  }, 0);

  const updateOverride = (permissionId: string, overrideType: OverrideType) => {
    setDraftOverrides((current) => ({
      ...current,
      [permissionId]: overrideType,
    }));
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setModuleFilter('ALL');
    setCurrentPage(1);
    // Focus back to search input after reset
    setTimeout(() => searchInputRef.current?.focus(), 0);
  };

  const handleModuleChange = (value: string) => {
    setModuleFilter(value);
    setCurrentPage(1);
  };

  const handlePagination = (page: number) => {
    setCurrentPage(page);
  };

  const handleSave = async () => {
    if (!userId) {
      return;
    }

    try {
      // Track which permissions were updated (using allRows to compare ALL permissions)
      const updatedPermissionIds = new Set<string>();
      allRows.forEach((row) => {
        const oldOverride = savedOverrides[row.permissionId] ?? 'INHERIT';
        const newOverride = draftOverrides[row.permissionId] ?? 'INHERIT';
        if (oldOverride !== newOverride) {
          updatedPermissionIds.add(row.permissionId);
        }
      });

      // Build request data
      const permissionsToSend = allRows.map((row) => ({
        permissionId: row.permissionId,
        overrideType: draftOverrides[row.permissionId] ?? 'INHERIT',
      }));

      // DEBUG: Log the data being sent
      console.log('[UserOverridesPage] Saving permissions:', {
        userId,
        totalRows: allRows.length,
        totalPermissionsToSend: permissionsToSend.length,
        updatedCount: updatedPermissionIds.size,
        samplePermissions: permissionsToSend.slice(0, 5),
        allPermissions: permissionsToSend,
      });

      // Save ALL permissions (not just filtered ones)
      await assignUserPermissionsMutation.mutateAsync({
        userId,
        data: {
          permissions: permissionsToSend,
        },
      });

      setSavedOverrides(draftOverrides);
      setRecentlyUpdated(updatedPermissionIds);
      
      // Invalidate React Query cache to refetch fresh data from database
      // This will refetch all userPermissions queries for this specific user
      await queryClient.invalidateQueries({
        predicate: (query) => {
          const queryKey = query.queryKey;
          return Array.isArray(queryKey) && queryKey.includes('userPermissions') && queryKey.includes(userId);
        },
      });
      
      toast.success('Cập nhật quyền thành công');

      // Clear recently updated highlight after 5 seconds
      setTimeout(() => setRecentlyUpdated(new Set()), 5000);
    } catch (error) {
      toast.error('Cập nhật quyền thất bại, vui lòng thử lại');
    }
  };

  const handleCancel = () => {
    navigate('/users', { replace: true });
  };

  if (!userId) {
    return <Navigate to="/iam/roles" replace />;
  }



  if (error) {
    return (
      <div className="p-10 max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
        <div className="flex items-center justify-center h-64">
          <div className="text-error-brand">Có lỗi xảy ra khi tải quyền người dùng</div>
        </div>
      </div>
    );
  }

  return (
    <div className=" max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
      <div className="mb-8">
        <IamBreadcrumbs items={[{ label: 'System', to: '/dashboard' }, { label: 'User Management', to: '/users' }]} currentLabel="User Overrides" />
        
        <h2 className="text-3xl font-black font-be-vietnam text-on-surface tracking-tight uppercase">{userName}</h2>
        <div className="flex items-center gap-2 text-on-surface/40 text-xs font-bold uppercase tracking-widest mt-1">
          <span className="bg-primary-brand/10 text-primary-brand px-2 py-0.5 rounded tracking-tighter">{overview?.effectiveCount ?? 0} effective permissions</span>
          <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
          <span>ID: {userId}</span>
        </div>
      </div>

      {/* Search & Filter Section */}
      <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 space-y-5 transition-all duration-500">
        {/* Row 1: Primary Search & Reset */}
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full group relative">
            <SearchInput
              ref={searchInputRef}
              placeholder="Tìm kiếm quyền theo tên resource, action, permission..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
            />
          </div>
          <button
            onClick={handleReset}
            className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm"
            title="Đặt lại bộ lọc"
          >
            <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">restart_alt</span>
            <span>Làm mới</span>
          </button>
        </div>

        {/* Divider */}
        <div className="h-px bg-outline-variant/5 w-full" />

        {/* Row 2: Module Filter */}
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
            <span className="material-symbols-outlined text-[20px]">filter_list</span>
          </div>
          <select
            className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60"
            value={moduleFilter}
            onChange={(event) => handleModuleChange(event.target.value)}
          >
            <option value="ALL">Tất cả modules</option>
            {availableModules.filter((m) => m !== 'ALL').map((module) => (
              <option key={module} value={module}>
                {module}
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm ghost-border border-outline-variant/10 overflow-hidden font-inter">
        <div className="p-6 bg-surface-container-low/30 border-b border-outline-variant/10 flex items-center justify-between">
          <div>
            <h3 className="font-be-vietnam font-bold text-lg text-on-surface">Resource Access Control</h3>
            <p className="text-xs text-on-surface/40 font-medium">Manually override inherited role permissions for this specific user account.</p>
          </div>
          <div className="flex gap-2">
            {[
              { label: 'Kế thừa', color: 'bg-on-surface/10' },
              { label: 'Cho phép', color: 'bg-primary-brand' },
              { label: 'Từ chối', color: 'bg-error-brand' },
            ].map((legend) => (
              <div key={legend.label} className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-base rounded text-[9px] font-black text-on-surface/60 uppercase tracking-widest font-be-vietnam">
                <span className={`w-1.5 h-1.5 rounded-full ${legend.color}`}></span>
                {legend.label}
              </div>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
          </div>
        ) : (
          <>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-high/20 border-b border-outline-variant/10">
                  <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest font-be-vietnam">Resource</th>
                  <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest font-be-vietnam">Action</th>
                  <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest text-center font-be-vietnam">Role Perm</th>
                  <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest text-center w-80 font-be-vietnam">User Override</th>
                  <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest text-right font-be-vietnam">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/5">
                {paginatedRows.map((row) => {
                  const currentOverride = draftOverrides[row.permissionId] ?? 'INHERIT';

                  return (
                    <tr key={row.permissionId} className={`${currentOverride !== 'INHERIT' ? 'bg-primary-brand/[0.01]' : ''} hover:bg-surface-base transition-colors group`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-on-surface/20 bg-surface-base p-1.5 rounded text-lg">
                            {row.resourceName.toLowerCase().includes('invoice') ? 'description' : 'shopping_cart'}
                          </span>
                          <div>
                            <div className="text-sm font-bold text-on-surface">{row.resourceName}</div>
                            <div className="text-[10px] text-on-surface/30 font-medium">{row.permissionName}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 bg-surface-base text-on-surface/50 text-[10px] font-bold rounded uppercase font-be-vietnam">{row.actionName}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className={`inline-flex items-center justify-center w-5 h-5 rounded-md border-2 border-outline-variant/20 bg-surface-base ${row.overrideType === 'INHERIT' ? 'text-primary-brand' : 'text-transparent'}`}>
                          <span className="material-symbols-outlined text-[14px] font-black">check</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <div className="inline-flex p-1 bg-surface-container-low rounded-xl ghost-border border-outline-variant/10">
                            {(['INHERIT', 'ALLOW', 'DENY'] as OverrideType[]).map((option) => (
                              <button
                                key={option}
                                className={`px-4 py-1 text-[10px] font-bold uppercase rounded-lg transition-all font-be-vietnam tracking-widest ${currentOverride === option
                                    ? option === 'ALLOW'
                                      ? 'bg-primary-brand text-white shadow-sm'
                                      : option === 'DENY'
                                        ? 'bg-error-brand text-white shadow-sm'
                                        : 'bg-white text-on-surface shadow-sm border border-outline-variant/10'
                                    : 'text-on-surface/30 hover:text-on-surface'
                                  }`}
                                onClick={() => updateOverride(row.permissionId, option)}
                                type="button"
                              >
                                {option === 'INHERIT' ? 'Kế thừa' : option === 'ALLOW' ? 'Cho phép' : 'Từ chối'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold rounded uppercase font-be-vietnam tracking-widest ${currentOverride === 'INHERIT' ? 'bg-on-surface/5 text-on-surface/40' : 'bg-primary-brand/10 text-primary-brand ring-1 ring-primary-brand/20'
                          }`}>
                          <span className="material-symbols-outlined text-[12px]">{currentOverride === 'INHERIT' ? 'link' : 'edit_note'}</span>
                          {currentOverride === 'INHERIT' ? 'Kế thừa' : 'Ghi đè'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="border-t border-outline-variant/10 bg-white">
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalPage={totalPages}
                totalElements={filteredRows.length}
                handlePagination={handlePagination}
              />
            </div>
          </>
        )}

        <div className="p-6 bg-surface-container-low/20 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-outline-variant/10">
          <div className="text-[11px] text-on-surface/40 font-bold uppercase tracking-widest flex items-center gap-2 font-be-vietnam">
            <span className="material-symbols-outlined text-sm text-primary-brand">info</span>
            {dirty ? `${pendingChangeCount} permission changes pending` : 'All changes saved'}
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button className="flex-1 md:flex-none px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-on-surface/40 hover:bg-white transition-all font-be-vietnam" onClick={handleCancel} type="button">
              Hủy (Cancel)
            </button>
            <button className="flex-1 md:flex-none px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-primary-brand text-white shadow-lg shadow-primary-brand/20 hover:brightness-110 transition-all font-be-vietnam active:scale-[0.98] disabled:opacity-60" disabled={!dirty || assignUserPermissionsMutation.isPending} onClick={handleSave} type="button">
              {assignUserPermissionsMutation.isPending ? 'Saving...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
