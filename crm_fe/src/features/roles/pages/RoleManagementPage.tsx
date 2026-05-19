import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useDeleteRole, useRoles } from '../../../hooks/useIAM';

export default function RoleManagement() {
  const navigate = useNavigate();
  const { data: roles, isLoading, error } = useRoles();
  const deleteRoleMutation = useDeleteRole();

  const [showInactiveOnly, setShowInactiveOnly] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<{ id: string; name: string } | null>(null);
  const [showUserOverridesModal, setShowUserOverridesModal] = useState(false);
  const [userIdInput, setUserIdInput] = useState('');

  const roleList = roles ?? [];

  const visibleRoles = useMemo(
    () => (showInactiveOnly ? roleList.filter((role) => role.status === 'INACTIVE') : roleList),
    [roleList, showInactiveOnly]
  );

  const activeRoleCount = roleList.filter((role) => role.status === 'ACTIVE').length;
  const inactiveRoleCount = roleList.length - activeRoleCount;

  const openCreateRole = () => {
    navigate('/iam/roles/create', {
      state: { returnTo: '/iam/roles' },
    });
  };

  const openPermissionEditor = (role: { id: string; name: string }) => {
    navigate(`/iam/roles/${role.id}/permissions`, {
      state: {
        source: 'management',
        roleName: role.name,
        returnTo: '/iam/roles',
      },
    });
  };

  const handleViewUserOverrides = () => {
    if (!userIdInput.trim()) {
      return;
    }
    navigate(`/iam/users/${userIdInput.trim()}/overrides`, {
      state: {
        returnTo: '/iam/roles',
        userName: userIdInput.trim(),
      },
    });
    setShowUserOverridesModal(false);
    setUserIdInput('');
  };

  const exportCsv = () => {
    const rows = ['id,name,status,description,createdAt,updatedAt', ...roleList.map((role) => [
      role.id,
      `"${role.name.replace(/"/g, '""')}"`,
      role.status,
      `"${(role.description ?? '').replace(/"/g, '""')}"`,
      role.createdAt,
      role.updatedAt,
    ].join(','))];

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = 'roles.csv';
    anchor.click();
    URL.revokeObjectURL(downloadUrl);
  };

  const confirmDeleteRole = async () => {
    if (!roleToDelete) {
      return;
    }

    await deleteRoleMutation.mutateAsync(roleToDelete.id);
    setRoleToDelete(null);
  };



  if (error) {
    return (
      <div className="p-8 lg:px-12 animate-in fade-in duration-500">
        <div className="flex items-center justify-center h-64">
          <div className="text-error-brand">Có lỗi xảy ra khi tải dữ liệu</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <IamBreadcrumbs currentLabel="Role Management" />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-on-surface font-headline">Quản lý vai trò</h1>
            <p className="mt-1 text-sm text-on-surface/60 font-body">Quản lý các cấp độ truy cập và phân quyền người dùng trong hệ thống.</p>
          </div>

          <div className="flex gap-3">
            <button
              className="flex items-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95"
              onClick={openCreateRole}
              type="button"
            >
              <span className="material-symbols-outlined whitespace-nowrap">add</span>
              Create Role
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3 font-inter">
          <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
            <div className="flex items-center justify-between mb-4">
              <span className="p-2 rounded-lg text-primary-brand bg-primary-brand/10">
                <span className="material-symbols-outlined fill">admin_panel_settings</span>
              </span>
              <span className="px-2 py-1 text-xs font-bold rounded-full text-tertiary-container bg-tertiary-container/10">ACTIVE</span>
            </div>
            <div className="text-2xl font-black text-on-surface font-headline">{activeRoleCount}</div>
            <div className="mt-1 text-xs font-bold tracking-widest uppercase text-on-surface/40">Vai trò đang hoạt động</div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
            <div className="flex items-center justify-between mb-4">
              <span className="p-2 rounded-lg text-tertiary-container bg-tertiary-container/10">
                <span className="material-symbols-outlined fill">group</span>
              </span>
            </div>
            <div className="text-2xl font-black text-on-surface font-headline">{roleList.length}</div>
            <div className="mt-1 text-xs font-bold tracking-widest uppercase text-on-surface/40">Tổng số vai trò</div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
            <div className="flex items-center justify-between mb-4">
              <span className="p-2 rounded-lg text-error-brand bg-error-brand/10">
                <span className="material-symbols-outlined fill">security</span>
              </span>
            </div>
            <div className="text-2xl font-black text-on-surface font-headline">{inactiveRoleCount}</div>
            <div className="mt-1 text-xs font-bold tracking-widest uppercase text-on-surface/40">Vai trò chưa kích hoạt</div>
          </div>
        </div>

        <div className="overflow-hidden bg-white shadow-sm rounded-2xl ghost-border border-outline-variant/10 font-inter">
          <div className="flex items-center justify-between p-6 border-b bg-surface-container-low/30 border-outline-variant/10">
            <div className="flex items-center gap-4">
              <span className="font-bold text-on-surface font-be-vietnam">Danh sách vai trò</span>
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase rounded text-primary-brand bg-primary-brand/10">
                {visibleRoles.length} {showInactiveOnly ? 'INACTIVE' : 'ACTIVE'}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                className={`rounded-lg p-2 transition-colors ${showInactiveOnly ? 'bg-primary-brand/10 text-primary-brand' : 'hover:bg-surface-container-low text-on-surface/40 hover:text-primary-brand'}`}
                onClick={() => setShowInactiveOnly((current) => !current)}
                type="button"
                title="Toggle inactive roles"
              >
                <span className="text-[20px] material-symbols-outlined">filter_list</span>
              </button>
              <button
                className="p-2 transition-colors rounded-lg text-on-surface/40 hover:bg-surface-container-low hover:text-primary-brand"
                onClick={exportCsv}
                type="button"
                title="Download CSV"
              >
                <span className="text-[20px] material-symbols-outlined">download</span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-24">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
            </div>
          ) : visibleRoles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary-brand text-[32px]">
                  admin_panel_settings
                </span>
              </div>
              <div className="text-center space-y-1">
                <p className="text-base font-bold text-on-surface">Không tìm thấy vai trò nào</p>
                <p className="text-sm text-on-surface/50">
                  Thử thay đổi bộ lọc hoặc tạo vai trò mới.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low/50">
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Tên vai trò</th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Mô tả</th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Trạng thái</th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-on-surface/40 font-be-vietnam">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/10">
                    {visibleRoles.map((role) => (
                      <tr key={role.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className={`h-2 w-2 rounded-full ${role.status === 'ACTIVE' ? 'bg-primary-brand' : 'bg-on-surface/20'}`} />
                            <span className="text-sm font-bold text-on-surface">{role.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm truncate text-on-surface/60 max-w-md">{role.description || 'Không có mô tả'}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${role.status === 'ACTIVE' ? 'bg-tertiary-container/10 text-tertiary-container' : 'bg-on-surface/5 text-on-surface/40'}`}>
                            {role.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase transition-all rounded-lg text-primary-brand hover:bg-primary-brand/5"
                              onClick={() => openPermissionEditor(role)}
                              type="button"
                            >
                              <span className="text-[18px] material-symbols-outlined">verified_user</span>
                              Edit Permissions
                            </button>
                            <button
                              className="p-1.5 transition-colors text-on-surface/30 hover:text-error-brand"
                              onClick={() => setRoleToDelete({ id: role.id, name: role.name })}
                              type="button"
                            >
                              <span className="text-[18px] material-symbols-outlined">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between p-4 border-t bg-surface-container-low/10 border-outline-variant/10">
                <span className="text-[11px] font-bold tracking-wide uppercase text-on-surface/40">
                  Hiển thị {visibleRoles.length} trên tổng số {roleList.length} vai trò
                </span>
                <span className="text-[11px] font-bold tracking-wide uppercase text-on-surface/40">
                  {activeRoleCount} active, {inactiveRoleCount} inactive
                </span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-start gap-4 p-5 border rounded-2xl bg-surface-container-high/20 border-outline-variant/10 shadow-sm">
          <span className="text-[24px] material-symbols-outlined text-primary-brand">lightbulb</span>
          <div>
            <p className="mb-1 text-sm font-bold text-on-surface font-be-vietnam">Mẹo: Cấu hình phân quyền</p>
            <p className="text-xs leading-relaxed text-on-surface/60 font-inter">Bạn có thể tạo vai trò mới, mở trình chỉnh quyền theo từng vai trò, hoặc xuất danh sách hiện tại để rà soát nhanh.</p>
          </div>
        </div>
      </div>

      <Modal
        footer={
          <div className="flex items-center justify-end gap-3">
            <button
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low"
              onClick={() => setRoleToDelete(null)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="px-4 py-2 text-sm font-bold text-white rounded-lg bg-error-brand disabled:opacity-60"
              disabled={deleteRoleMutation.isPending}
              onClick={confirmDeleteRole}
              type="button"
            >
              {deleteRoleMutation.isPending ? 'Deleting...' : 'Delete Role'}
            </button>
          </div>
        }
        isOpen={roleToDelete !== null}
        onClose={() => setRoleToDelete(null)}
        size="md"
        title="Delete role"
      >
        <div className="space-y-3">
          <p className="text-sm text-on-surface/70">
            This removes <span className="font-bold text-on-surface">{roleToDelete?.name}</span> from the role Category.
          </p>
          <p className="text-xs text-on-surface/40">
            The backend should block deletion if the role is still assigned to active users.
          </p>
          {deleteRoleMutation.isError ? <p className="text-sm text-error-brand">Unable to delete the role. Please try again.</p> : null}
        </div>
      </Modal>

      <Modal
        footer={
          <div className="flex items-center justify-end gap-3">
            <button
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low"
              onClick={() => {
                setShowUserOverridesModal(false);
                setUserIdInput('');
              }}
              type="button"
            >
              Cancel
            </button>
            <button
              className="px-4 py-2 text-sm font-bold text-white rounded-lg bg-primary-brand disabled:opacity-60"
              disabled={!userIdInput.trim()}
              onClick={handleViewUserOverrides}
              type="button"
            >
              View Overrides
            </button>
          </div>
        }
        isOpen={showUserOverridesModal}
        onClose={() => {
          setShowUserOverridesModal(false);
          setUserIdInput('');
        }}
        size="md"
        title="View User Permission Overrides"
      >
        <div className="space-y-4">
          <p className="text-sm text-on-surface/70">Enter the user ID to view and manage their permission overrides.</p>
          <input
            autoFocus
            className="w-full px-4 py-2 text-sm border rounded-lg border-outline-variant bg-surface placeholder-on-surface/40 text-on-surface focus:outline-none focus:border-primary-brand"
            onChange={(e) => setUserIdInput(e.target.value)}
            placeholder="User ID (e.g., user-123)"
            type="text"
            value={userIdInput}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && userIdInput.trim()) {
                handleViewUserOverrides();
              }
            }}
          />
        </div>
      </Modal>
    </div>
  );
}
