import { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useAssignPermissionsToRole, usePermissionMatrix, useRole, useRolePermissions } from '../../../hooks/useIAM';

type PermissionMatrixLocationState = {
  source?: 'management' | 'create-role';
  returnTo?: string;
  roleName?: string;
};

export default function PermissionMatrix() {
  const navigate = useNavigate();
  const location = useLocation();
  const { roleId } = useParams();
  const routeState = (location.state as PermissionMatrixLocationState | undefined) ?? {};

  const { data: permissionMatrix, isLoading: matrixLoading, error: matrixError } = usePermissionMatrix();
  const { data: role, isLoading: roleLoading, error: roleError } = useRole(roleId ?? '');
  const { data: rolePermissions } = useRolePermissions(roleId ?? '');
  const assignPermissionsMutation = useAssignPermissionsToRole();

  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<Set<string>>(new Set());
  const [savedPermissionIds, setSavedPermissionIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const permissionIds = new Set((rolePermissions ?? []).map((permission) => permission.id));
    setSelectedPermissionIds(permissionIds);
    setSavedPermissionIds(new Set(permissionIds));
  }, [rolePermissions, roleId]);

  useEffect(() => {
    if (!selectedModuleId && (permissionMatrix ?? []).length > 0) {
      setSelectedModuleId(permissionMatrix![0].moduleId);
    }
  }, [permissionMatrix, selectedModuleId]);

  const matrix = permissionMatrix ?? [];
  const currentModule = useMemo(
    () => matrix.find((module) => module.moduleId === selectedModuleId) ?? matrix[0],
    [matrix, selectedModuleId]
  );

  const returnTo = routeState.returnTo ?? '/iam/roles';
  const roleName = role?.name ?? routeState.roleName ?? 'Role';

  const currentModulePermissionIds = useMemo(() => {
    const ids = new Set<string>();
    currentModule?.resources.forEach((resource) => {
      resource.actions.forEach((action) => ids.add(action.permissionId));
    });
    return ids;
  }, [currentModule]);

  const currentModuleActions = useMemo(() => {
    const actionsMap = new Map<string, string>();
    currentModule?.resources.forEach((resource) => {
      resource.actions.forEach((action) => {
        actionsMap.set(action.actionCode, action.actionName);
      });
    });
    return Array.from(actionsMap.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [currentModule]);

  const isDirty = useMemo(() => {
    if (selectedPermissionIds.size !== savedPermissionIds.size) {
      return true;
    }

    for (const permissionId of selectedPermissionIds) {
      if (!savedPermissionIds.has(permissionId)) {
        return true;
      }
    }

    return false;
  }, [savedPermissionIds, selectedPermissionIds]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty) {
        return;
      }

      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const activePermissionCount = selectedPermissionIds.size;
  const totalPermissionCount = matrix.reduce((count, module) => count + module.resources.reduce((resourceCount, resource) => resourceCount + resource.actions.length, 0), 0);

  const togglePermission = (permissionId: string) => {
    setSelectedPermissionIds((current) => {
      const next = new Set(current);
      if (next.has(permissionId)) {
        next.delete(permissionId);
      } else {
        next.add(permissionId);
      }
      return next;
    });
  };

  const selectAllCurrentModule = () => {
    setSelectedPermissionIds((current) => new Set([...current, ...currentModulePermissionIds]));
  };

  const clearCurrentModule = () => {
    setSelectedPermissionIds((current) => {
      const next = new Set(current);
      currentModulePermissionIds.forEach((permissionId) => next.delete(permissionId));
      return next;
    });
  };

  const resetChanges = () => {
    setSelectedPermissionIds(new Set(savedPermissionIds));
  };

  const handleSave = async () => {
    if (!roleId) {
      return;
    }

    await assignPermissionsMutation.mutateAsync({
      roleId,
      data: { permissionIds: [...selectedPermissionIds] },
    });

    setSavedPermissionIds(new Set(selectedPermissionIds));
    navigate(returnTo, {
      replace: true,
      state: {
        roleId,
        roleName,
      },
    });
  };

  const handleExit = () => {
    navigate(returnTo, {
      replace: true,
      state: {
        roleId,
        roleName,
      },
    });
  };

  if (!roleId) {
    return <Navigate to="/iam/roles" replace />;
  }



  if (matrixError || roleError) {
    return (
      <div className="p-8 max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
        <div className="flex items-center justify-center h-64">
          <div className="text-error-brand">Có lỗi xảy ra khi tải ma trận quyền</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <IamBreadcrumbs currentLabel="Permission Matrix" />
          <h1 className="text-3xl font-black font-be-vietnam tracking-tighter text-on-surface uppercase">Edit Permissions: {roleName}</h1>
          <p className="text-on-surface/60 mt-1">Ma trận phân quyền theo vai trò</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="px-4 py-2 text-sm font-bold text-on-surface/50 hover:bg-surface-container-low rounded-lg transition-colors font-be-vietnam uppercase tracking-widest disabled:opacity-50"
            disabled={!isDirty}
            onClick={resetChanges}
            type="button"
          >
            Discard
          </button>
          <button
            className="px-5 py-2 bg-primary-brand text-white text-sm font-bold rounded-lg shadow-sm border-t border-white/20 active:scale-95 transition-all font-be-vietnam uppercase tracking-widest disabled:opacity-60"
            disabled={!isDirty || assignPermissionsMutation.isPending}
            onClick={handleSave}
            type="button"
          >
            {assignPermissionsMutation.isPending ? 'Saving...' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3 rounded-xl shadow-sm ghost-border border-outline-variant/10">
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto px-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-on-surface/40 whitespace-nowrap font-be-vietnam">Select Module</label>
          <div className="relative w-full sm:w-72">
            <select
              className="w-full appearance-none bg-surface-container-low border border-outline-variant/10 rounded-lg px-4 py-2 text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary-brand/10 transition-all cursor-pointer"
              value={selectedModuleId}
              onChange={(event) => setSelectedModuleId(event.target.value)}
            >
              {matrix.map((module) => (
                <option key={module.moduleId} value={module.moduleId}>
                  {module.moduleName}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface/40 pointer-events-none">expand_more</span>
          </div>
        </div>
        <div className="px-4 flex items-center gap-2 text-[10px] font-black uppercase text-on-surface/40 tracking-widest border-l border-outline-variant/10 h-8 font-be-vietnam">
          <span className="material-symbols-outlined text-[16px]">filter_alt</span>
          {activePermissionCount}/{totalPermissionCount} permissions selected
        </div>
      </div>

      <section className="bg-surface-container-low rounded-xl overflow-hidden shadow-sm ghost-border border-outline-variant/10">
        <div className="px-6 py-4 bg-surface-container-high/50 flex items-center justify-between border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary-brand bg-primary-brand/10 p-2 rounded-lg fill">verified_user</span>
            <div>
              <h3 className="font-be-vietnam font-bold text-lg tracking-tight leading-none text-on-surface">{currentModule?.moduleName ?? 'Module permissions'}</h3>
              <p className="text-[10px] text-on-surface/40 mt-1 font-bold uppercase tracking-widest">{currentModule?.moduleDescription ?? 'Active module view'}</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-[10px] font-bold text-on-surface/40 uppercase tracking-widest font-be-vietnam">
            <span className="text-on-surface font-black">Module actions:</span>
            <div className="flex items-center gap-3">
              <button className="hover:text-primary-brand underline decoration-2 underline-offset-4" onClick={selectAllCurrentModule} type="button">
                Select all
              </button>
              <button className="hover:text-primary-brand underline decoration-2 underline-offset-4" onClick={clearCurrentModule} type="button">
                Clear module
              </button>
            </div>
          </div>
        </div>

        {matrixLoading || roleLoading ? (
          <div className="flex justify-center items-center py-24 bg-white">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b border-outline-variant/10">
                <th className="px-6 py-4 w-[40%]">
                  <div className="flex items-center gap-3">
                    <input checked={currentModulePermissionIds.size > 0 && [...currentModulePermissionIds].every((permissionId) => selectedPermissionIds.has(permissionId))} className="rounded border-outline-variant text-primary-brand w-4 h-4" onChange={selectAllCurrentModule} type="checkbox" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-on-surface/40 font-be-vietnam">Resource Entity</span>
                  </div>
                </th>
                {currentModuleActions.map(([actionCode, actionName]) => (
                  <th key={actionCode} className="px-4 py-4 text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="text-[9px] font-black uppercase text-on-surface/40 tracking-tighter font-be-vietnam">{actionName}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10">
              {(currentModule?.resources ?? []).map((resource) => (
                <tr key={resource.resourceId} className="bg-white hover:bg-primary-brand/[0.01] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <input
                        checked={resource.actions.every((action) => selectedPermissionIds.has(action.permissionId))}
                        className="rounded border-outline-variant text-primary-brand w-4 h-4"
                        onChange={() => {
                          const allSelected = resource.actions.every((action) => selectedPermissionIds.has(action.permissionId));
                          setSelectedPermissionIds((current) => {
                            const next = new Set(current);
                            resource.actions.forEach((action) => {
                              if (allSelected) {
                                next.delete(action.permissionId);
                              } else {
                                next.add(action.permissionId);
                              }
                            });
                            return next;
                          });
                        }}
                        type="checkbox"
                      />
                      <div>
                        <div className="font-bold text-sm tracking-tight text-on-surface">{resource.resourceName}</div>
                        <div className="text-[10px] text-on-surface/40 font-medium">{resource.resourceDescription || resource.resourceCode}</div>
                      </div>
                    </div>
                  </td>
                  {resource.actions.map((action) => (
                    <td key={action.actionId} className="px-4 py-4 text-center">
                      <input
                        checked={selectedPermissionIds.has(action.permissionId)}
                        className="rounded border-outline-variant text-primary-brand w-4 h-4"
                        onChange={() => togglePermission(action.permissionId)}
                        type="checkbox"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mt-6 pb-24">
        <div className="bg-primary-brand/[0.03] p-6 rounded-xl ghost-border border-primary-brand/10 flex flex-col justify-center items-center text-center">
          <div className="text-3xl font-black text-primary-brand font-be-vietnam mb-1">{activePermissionCount}/{totalPermissionCount}</div>
          <div className="text-[10px] font-bold uppercase text-on-surface/40 tracking-widest font-be-vietnam">Active Permissions</div>
          <div className="mt-4 w-full bg-outline-variant/20 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary-brand h-full transition-all duration-1000" style={{ width: `${totalPermissionCount ? (activePermissionCount / totalPermissionCount) * 100 : 0}%` }}></div>
          </div>
        </div>
      </div>

      <footer className="fixed bottom-0 right-0 left-72 bg-white/80 backdrop-blur-xl border-t border-outline-variant/10 z-40 p-5 shadow-[0_-8px_24px_rgba(0,0,0,0.03)] flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-on-surface/40 font-medium font-be-vietnam">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isDirty ? 'bg-primary-brand animate-pulse' : 'bg-tertiary-container'}`}></span>
            <span>{isDirty ? 'Unsaved permission changes detected' : 'All changes saved'}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-6 py-2.5 text-xs font-bold text-on-surface/50 hover:bg-surface-container-low rounded-lg transition-colors font-be-vietnam uppercase tracking-widest" onClick={handleExit} type="button">
            Cancel
          </button>
          <button className="px-8 py-2.5 bg-primary-brand text-white text-xs font-black rounded-lg shadow-lg shadow-primary-brand/10 border-t border-white/20 active:scale-95 transition-all font-be-vietnam uppercase tracking-widest flex items-center gap-2 disabled:opacity-60" disabled={!isDirty || assignPermissionsMutation.isPending} onClick={handleSave} type="button">
            <span className="material-symbols-outlined text-[18px]">save</span>
            {assignPermissionsMutation.isPending ? 'Saving...' : 'Lưu thay đổi'}
          </button>
        </div>
      </footer>
    </div>
  );
}
