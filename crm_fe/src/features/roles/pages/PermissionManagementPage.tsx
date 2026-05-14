import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { usePermissionsList, useCreatePermission, useUpdatePermission, useDeletePermission, useLockPermission, useUnlockPermission } from '../../../hooks/useIAM';
import { Search, Plus, Edit2, Trash2, Lock, Unlock } from 'lucide-react';
import Modal from '../../../components/common/Modal';

interface PermissionFormData {
  code: string;
  name: string;
  description?: string;
  resourceId: string;
  actionId: string;
}

export default function PermissionManagementPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PermissionFormData>({
    code: '',
    name: '',
    description: '',
    resourceId: '',
    actionId: '',
  });

  // Queries and Mutations
  const { data: permissionsResponse, isLoading } = usePermissionsList({
    page: currentPage - 1,
    size: pageSize,
    search: searchTerm,
  });
  const createMutation = useCreatePermission();
  const updateMutation = useUpdatePermission();
  const deleteMutation = useDeletePermission();
  const lockMutation = useLockPermission();
  const unlockMutation = useUnlockPermission();

  // Extract permissions from response
  const permissions = useMemo(() => {
    if (!permissionsResponse) return [];
    // Handle both array and paginated response
    if (Array.isArray(permissionsResponse)) return permissionsResponse;
    if (permissionsResponse.content) return permissionsResponse.content;
    return [];
  }, [permissionsResponse]);

  const totalPages = useMemo(() => {
    if (!permissionsResponse) return 1;
    if (permissionsResponse.totalPages) return permissionsResponse.totalPages;
    return Math.ceil((permissionsResponse.length || 0) / pageSize);
  }, [permissionsResponse, pageSize]);

  const handleOpenForm = (permission?: any) => {
    if (permission) {
      setEditingId(permission.id);
      setFormData({
        code: permission.code,
        name: permission.name,
        description: permission.description,
        resourceId: permission.resource?.id || '',
        actionId: permission.action?.id || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        code: '',
        name: '',
        description: '',
        resourceId: '',
        actionId: '',
      });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          data: formData,
        });
      } else {
        await createMutation.mutateAsync(formData);
      }
      handleCloseForm();
    } catch (error) {
      console.error('Error saving permission:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa quyền này?')) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting permission:', error);
      }
    }
  };

  const handleLock = async (id: string) => {
    try {
      await lockMutation.mutateAsync(id);
    } catch (error) {
      console.error('Error locking permission:', error);
    }
  };

  const handleUnlock = async (id: string) => {
    try {
      await unlockMutation.mutateAsync(id);
    } catch (error) {
      console.error('Error unlocking permission:', error);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  return (
    <div>
      <IamBreadcrumbs
        items={[
          { label: 'System', path: '/dashboard' },
          { label: 'Roles & Permissions', path: '/iam/roles' },
          { label: 'Permission Management' },
        ]}
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quản lý Quyền Hạn</h1>
            <p className="mt-2 text-gray-600">
              Quản lý danh sách quyền hạn trong hệ thống, tìm kiếm, thêm, sửa, xóa và khóa/mở khóa quyền hạn.
            </p>
          </div>
          <button
            onClick={() => handleOpenForm()}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Thêm Quyền
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng quyền</p>
                <p className="text-2xl font-bold text-gray-900">
                  {permissionsResponse?.totalElements || 0}
                </p>
              </div>
              <div className="text-3xl text-blue-600">📋</div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Quyền hoạt động</p>
                <p className="text-2xl font-bold text-gray-900">
                  {permissions.filter((p: any) => !p.locked).length}
                </p>
              </div>
              <div className="text-3xl text-green-600">✓</div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Quyền khóa</p>
                <p className="text-2xl font-bold text-gray-900">
                  {permissions.filter((p: any) => p.locked).length}
                </p>
              </div>
              <div className="text-3xl text-red-600">🔒</div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm theo code hoặc tên quyền..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="flex-1 bg-transparent outline-none text-gray-900"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-gray-700">Code</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-700">Tên</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-700">Mô tả</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-700">Resource</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-700">Action</th>
                  <th className="text-left px-6 py-3 font-semibold text-gray-700">Trạng thái</th>
                  <th className="text-center px-6 py-3 font-semibold text-gray-700">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      Đang tải...
                    </td>
                  </tr>
                ) : permissions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                      Không có quyền nào
                    </td>
                  </tr>
                ) : (
                  permissions.map((permission: any) => (
                    <tr key={permission.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-sm text-gray-900">
                        {permission.code}
                      </td>
                      <td className="px-6 py-4 text-gray-900">{permission.name}</td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {permission.description || '-'}
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {permission.resource?.name || '-'}
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {permission.action?.name || '-'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                            permission.locked
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {permission.locked ? 'Khóa' : 'Hoạt động'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenForm(permission)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Sửa"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {permission.locked ? (
                            <button
                              onClick={() => handleUnlock(permission.id)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Mở khóa"
                            >
                              <Unlock className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleLock(permission.id)}
                              className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                              title="Khóa"
                            >
                              <Lock className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(permission.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Hiển thị {permissions.length} trên tổng số{' '}
              {permissionsResponse?.totalElements || 0} quyền
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Trước
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = currentPage - 2 + i;
                if (page < 1 || page > totalPages) return null;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 rounded ${
                      currentPage === page
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Sau
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <Modal isOpen={isFormOpen} onClose={handleCloseForm} title={editingId ? 'Sửa Quyền' : 'Thêm Quyền'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="VD: PERMISSION:READ"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tên quyền"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Mô tả về quyền này"
              rows={3}
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resource ID
              </label>
              <input
                type="text"
                value={formData.resourceId}
                onChange={(e) => setFormData({ ...formData, resourceId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ID của resource"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Action ID
              </label>
              <input
                type="text"
                value={formData.actionId}
                onChange={(e) => setFormData({ ...formData, actionId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="ID của action"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={handleCloseForm}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {editingId ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
