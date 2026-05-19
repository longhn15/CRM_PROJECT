import { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import Pagination from '../../../components/common/Pagination';
import { useAssignUserPermissions, useModules, useResources, useUserPermissions } from '../../../hooks/useIAM';
import { fa } from 'zod/v4/locales';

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
  const routeState = (location.state as UserOverridesLocationState | undefined) ?? {};

  // Debug: Log extracted userId
  console.log('[UserOverridesPage] Extracted userId:', userId);

  const { data: overview, isLoading, error } = useUserPermissions(userId ?? '');
  const assignUserPermissionsMutation = useAssignUserPermissions();

  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(7);
  const [savedOverrides, setSavedOverrides] = useState<Record<string, OverrideType>>({});
  const [draftOverrides, setDraftOverrides] = useState<Record<string, OverrideType>>({});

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

  useEffect(() => {
    const initialOverrides = rows.reduce<Record<string, OverrideType>>((accumulator, row) => {
      accumulator[row.permissionId] = row.overrideType;
      return accumulator;
    }, {});

    setSavedOverrides(initialOverrides);
    setDraftOverrides(initialOverrides);
  }, [rows, userId]);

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

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch = `${row.resourceName} ${row.actionName} ${row.permissionName} ${row.permissionCode}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      if (moduleFilter === 'ALL') return matchesSearch;

      const resourceKey = (row.resourceName ?? '').trim().toLowerCase();
      const moduleNameForResource = resourceModuleMap.get(resourceKey) ?? '';

      const matchesModule = moduleNameForResource
        ? moduleNameForResource === moduleFilter
        : // fallback: try compare resourceName directly to module filter (case-insensitive)
          (row.resourceName ?? '').trim().toLowerCase() === moduleFilter.trim().toLowerCase();

      return matchesSearch && matchesModule;
    });
  }, [moduleFilter, rows, searchTerm, resourceModuleMap]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredRows.length / pageSize));
  }, [filteredRows.length, pageSize]);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredRows.slice(startIndex, startIndex + pageSize);
  }, [currentPage, filteredRows, pageSize]);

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

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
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

    await assignUserPermissionsMutation.mutateAsync({
      userId,
      data: {
        permissions: rows.map((row) => ({
          permissionId: row.permissionId,
          overrideType: draftOverrides[row.permissionId] ?? 'INHERIT',
        })),
      },
    });

    setSavedOverrides(draftOverrides);
    navigate(returnTo, { replace: true });
  };

  const handleCancel = () => {
    navigate(returnTo, { replace: true });
  };

  if (!userId) {
    return <Navigate to="/iam/roles" replace />;
  }

  if (isLoading) {
    return (
      <div className="p-10 max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
        <div className="flex items-center justify-center h-64">
          <div className="text-on-surface/60">Đang tải quyền người dùng...</div>
        </div>
      </div>
    );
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
    <div className="p-10 max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <IamBreadcrumbs currentLabel="User Overrides" />
          <h2 className="text-3xl font-black font-be-vietnam text-on-surface tracking-tight uppercase">{userName}</h2>
          <div className="flex items-center gap-2 text-on-surface/40 text-xs font-bold uppercase tracking-widest mt-1">
            <span className="bg-primary-brand/10 text-primary-brand px-2 py-0.5 rounded tracking-tighter">{overview?.effectiveCount ?? 0} effective permissions</span>
            <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
            <span>ID: {userId}</span>
          </div>

          <div className="mt-4 relative w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/30 text-sm">person_search</span>
            <input
              className="w-full pl-10 pr-4 py-2 bg-white ghost-border border-outline-variant/10 rounded-lg text-xs font-bold focus:ring-2 focus:ring-primary-brand/10 transition-all font-be-vietnam uppercase tracking-widest"
              placeholder="Search permission..."
              type="text"
              value={searchTerm}
              onChange={(event) => handleSearchChange(event.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 min-w-[240px]">
          <label className="text-[10px] font-black text-on-surface/40 uppercase tracking-widest px-1 font-be-vietnam">Filter by Module</label>
          <div className="relative">
            <select
              className="w-full appearance-none bg-white border border-outline-variant/10 rounded-lg px-4 py-2.5 text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary-brand/10 transition-all cursor-pointer"
              value={moduleFilter}
              onChange={(event) => handleModuleChange(event.target.value)}
            >
              {availableModules.map((module) => (
                <option key={module} value={module}>
                  {module === 'ALL' ? 'All modules' : module}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface/30 pointer-events-none">unfold_more</span>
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
                            className={`px-4 py-1 text-[10px] font-bold uppercase rounded-lg transition-all font-be-vietnam tracking-widest ${
                              currentOverride === option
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
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold rounded uppercase font-be-vietnam tracking-widest ${
                      currentOverride === 'INHERIT' ? 'bg-on-surface/5 text-on-surface/40' : 'bg-primary-brand/10 text-primary-brand ring-1 ring-primary-brand/20'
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
