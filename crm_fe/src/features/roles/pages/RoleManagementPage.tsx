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

  if (isLoading) {
    return (
      <div className="p-8 lg:px-12 animate-in fade-in duration-500">
        <div className="flex items-center justify-center h-64">
          <div className="text-on-surface/60">Đang tải...</div>
        </div>
      </div>
    );
  }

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
    <div className="p-8 lg:px-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <IamBreadcrumbs currentLabel="Role Management" />
          <h1 className="text-3xl font-black text-on-surface tracking-tight font-headline">Quản lý vai trò</h1>
          <p className="text-on-surface/60 text-sm mt-1 font-body">Quản lý các cấp độ truy cập và phân quyền người dùng trong hệ thống.</p>
        </div>
        <button
          className="flex items-center gap-2 bg-primary-brand text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-brand/20 hover:opacity-90 transition-all active:scale-95"
          onClick={openCreateRole}
          type="button"
        >
          <span className="material-symbols-outlined whitespace-nowrap">add</span>
          Create Role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 font-inter">
        <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-primary-brand/10 rounded-lg text-primary-brand">
              <span className="material-symbols-outlined fill">admin_panel_settings</span>
            </span>
            <span className="text-xs font-bold text-tertiary-container px-2 py-1 bg-tertiary-container/10 rounded-full">ACTIVE</span>
          </div>
          <div className="text-2xl font-black font-headline text-on-surface">{activeRoleCount}</div>
          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">Vai trò đang hoạt động</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-tertiary-container/10 rounded-lg text-tertiary-container">
              <span className="material-symbols-outlined fill">group</span>
            </span>
          </div>
          <div className="text-2xl font-black font-headline text-on-surface">{roleList.length}</div>
          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">Tổng số vai trò</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-error-brand/10 rounded-lg text-error-brand">
              <span className="material-symbols-outlined fill">security</span>
            </span>
          </div>
          <div className="text-2xl font-black font-headline text-on-surface">{inactiveRoleCount}</div>
          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">Vai trò chưa kích hoạt</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden ghost-border border-outline-variant/10 font-inter">
        <div className="p-6 flex items-center justify-between bg-surface-container-low/30 border-b border-outline-variant/10">
          <div className="flex items-center gap-4">
            <span className="font-bold text-on-surface font-be-vietnam">Danh sách vai trò</span>
            <span className="text-[10px] bg-primary-brand/10 px-2 py-0.5 rounded text-primary-brand uppercase tracking-widest font-bold">
              {visibleRoles.length} {showInactiveOnly ? 'INACTIVE' : 'ACTIVE'}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              className={`p-2 rounded-lg transition-colors ${showInactiveOnly ? 'bg-primary-brand/10 text-primary-brand' : 'hover:bg-surface-container-low text-on-surface/40 hover:text-primary-brand'}`}
              onClick={() => setShowInactiveOnly((current) => !current)}
              type="button"
              title="Toggle inactive roles"
            >
              <span className="material-symbols-outlined text-[20px]">filter_list</span>
            </button>
            <button
              className="p-2 hover:bg-surface-container-low rounded-lg transition-colors text-on-surface/40 hover:text-primary-brand"
              onClick={exportCsv}
              type="button"
              title="Download CSV"
            >
              <span className="material-symbols-outlined text-[20px]">download</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low/50">
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-on-surface/40 font-be-vietnam">Tên vai trò</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-on-surface/40 font-be-vietnam">Mô tả</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-on-surface/40 font-be-vietnam">Trạng thái</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-on-surface/40 text-right font-be-vietnam">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10">
              {visibleRoles.map((role) => (
                <tr key={role.id} className="hover:bg-primary-brand/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${role.status === 'ACTIVE' ? 'bg-primary-brand' : 'bg-on-surface/20'}`}></div>
                      <span className="font-bold text-on-surface text-sm">{role.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-on-surface/60 max-w-md truncate">{role.description || 'Không có mô tả'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${role.status === 'ACTIVE' ? 'bg-tertiary-container/10 text-tertiary-container' : 'bg-on-surface/5 text-on-surface/40'}`}>
                      {role.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        className="flex items-center gap-1 text-primary-brand text-[11px] font-bold px-3 py-1.5 rounded-lg hover:bg-primary-brand/5 transition-all uppercase tracking-wider"
                        onClick={() => openPermissionEditor(role)}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">verified_user</span>
                        Edit Permissions
                      </button>
                      <button
                        className="p-1.5 text-on-surface/30 hover:text-error-brand transition-colors"
                        onClick={() => setRoleToDelete({ id: role.id, name: role.name })}
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-surface-container-low/10 flex items-center justify-between border-t border-outline-variant/10">
          <span className="text-[11px] text-on-surface/40 font-bold uppercase tracking-wide">
            Hiển thị {visibleRoles.length} trên tổng số {roleList.length} vai trò
          </span>
          <span className="text-[11px] text-on-surface/40 font-bold uppercase tracking-wide">{activeRoleCount} active, {inactiveRoleCount} inactive</span>
        </div>
      </div>

      <div className="mt-8 bg-surface-container-high/20 p-5 rounded-2xl flex items-start gap-4 border border-outline-variant/10 shadow-sm">
        <span className="material-symbols-outlined text-primary-brand text-[24px]">lightbulb</span>
        <div>
          <p className="text-sm font-bold text-on-surface mb-1 font-be-vietnam">Mẹo: Cấu hình phân quyền</p>
          <p className="text-xs text-on-surface/60 leading-relaxed font-inter">Bạn có thể tạo vai trò mới, mở trình chỉnh quyền theo từng vai trò, hoặc xuất danh sách hiện tại để rà soát nhanh.</p>
        </div>
      </div>

      <Modal
        footer={
          <div className="flex items-center justify-end gap-3">
            <button className="px-4 py-2 rounded-lg text-sm font-bold text-on-surface/60 hover:bg-surface-container-low" onClick={() => setRoleToDelete(null)} type="button">
              Cancel
            </button>
            <button
              className="px-4 py-2 rounded-lg text-sm font-bold text-white bg-error-brand disabled:opacity-60"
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
            This removes <span className="font-bold text-on-surface">{roleToDelete?.name}</span> from the role catalog.
          </p>
          <p className="text-xs text-on-surface/40">
            The backend should block deletion if the role is still assigned to active users.
          </p>
          {deleteRoleMutation.isError ? (
            <p className="text-sm text-error-brand">Unable to delete the role. Please try again.</p>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
