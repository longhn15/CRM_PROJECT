import React, { useState, useMemo, useEffect } from 'react';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import {
  usePermissionsList,
  useCreatePermission,
  useUpdatePermission,
  useDeletePermission,
} from '../../../hooks/useIAM';
import { Edit2, Trash2 } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import ConfirmModal from '../../../components/common/ConfirmModal';
import Pagination from '../../../components/common/Pagination';
import axiosInstance from '../../../services/axiosInstance';

interface PermissionFormData {
  code: string;
  name: string;
  description?: string;
  resourceId: string;
  actionId: string;
  scope: 'OWN' | 'STORE' | 'ALL';
}

interface Resource {
  id: string;
  name: string;
}

interface Action {
  id: string;
  name: string;
}

interface BaseResponse<T> {
  status: string;
  code: number;
  message: string;
  data: T;
}

export default function PermissionManagementPage() {
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(7);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [resources, setResources] = useState<Resource[]>([]);
  const [actions, setActions] = useState<Action[]>([]);

  const [formData, setFormData] = useState<PermissionFormData>({
    code: '',
    name: '',
    description: '',
    resourceId: '',
    actionId: '',
    scope: 'ALL',
  });

  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState<string | null>(null);

  // =========================
  // Queries & Mutations
  // =========================

  const { data: permissionsResponse, isLoading, refetch } =
    usePermissionsList({
      page: currentPage - 1,
      size: pageSize,
      search: appliedSearchTerm || undefined,
    });

  // Separate stats query: count active permissions from the full list,
  // not only the current pagination page.
  const { data: allPermissionsForStatsResponse } = usePermissionsList({
    page: 0,
    size: 1000,
  });

  // Debug logging
  useEffect(() => {
    console.log('DEBUG - permissionsResponse:', permissionsResponse);
    console.log('DEBUG - permissionsResponse type:', typeof permissionsResponse);
    console.log('DEBUG - is array?', Array.isArray(permissionsResponse));
    if (permissionsResponse && typeof permissionsResponse === 'object') {
      console.log('DEBUG - keys:', Object.keys(permissionsResponse));
    }
  }, [permissionsResponse]);

  const createMutation = useCreatePermission();
  const updateMutation = useUpdatePermission();
  const deleteMutation = useDeletePermission();

  // =========================
  // Fetch dropdown data
  // =========================

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [resourceRes, actionRes] = await Promise.all([
          axiosInstance.get<BaseResponse<Resource[]>>('/resources'),
          axiosInstance.get<BaseResponse<Action[]>>('/actions'),
        ]);

        setResources(resourceRes.data.data || []);
        setActions(actionRes.data.data || []);
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
      }
    };

    fetchDropdownData();
  }, []);

  // =========================
  // Permissions data
  // =========================

  const permissions = useMemo(() => {
    if (!permissionsResponse) return [];

    // API wraps data in response.data
    const data = permissionsResponse.data || permissionsResponse;

    if (Array.isArray(data)) {
      return data;
    }

    if (data.content) {
      return data.content;
    }

    return [];
  }, [permissionsResponse]);

  const totalPermissions = useMemo(() => {
    if (!permissionsResponse) return 0;

    const data = permissionsResponse.data || permissionsResponse;

    if (data.totalElements) {
      return data.totalElements;
    }

    if (Array.isArray(data)) {
      return data.length;
    }

    return 0;
  }, [permissionsResponse]);

  const totalPages = useMemo(() => {
    if (!permissionsResponse) return 1;

    const data = permissionsResponse.data || permissionsResponse;

    if (data.totalPages) {
      return data.totalPages;
    }

    return Math.ceil(totalPermissions / pageSize);
  }, [permissionsResponse, totalPermissions, pageSize]);

  const activePermissionCount = useMemo(() => {
    if (!allPermissionsForStatsResponse) return 0;

    const statsData =
      allPermissionsForStatsResponse.data || allPermissionsForStatsResponse;

    const statsPermissions = Array.isArray(statsData)
      ? statsData
      : statsData.content || [];

    return statsPermissions.filter((p: any) => !p.locked).length;
  }, [allPermissionsForStatsResponse]);

  // =========================
  // Helpers
  // =========================

  const getResourceName = (resourceId: string): string => {
    return (
      resources.find((r) => r.id === resourceId)?.name || resourceId || '-'
    );
  };

  const getActionName = (actionId: string): string => {
    return actions.find((a) => a.id === actionId)?.name || actionId || '-';
  };

  // =========================
  // Form handlers
  // =========================

  const handleOpenForm = (permission?: any) => {
    if (permission) {
      setEditingId(permission.id);

      setFormData({
        code: permission.code,
        name: permission.name,
        description: permission.description || '',
        resourceId:
          permission.resourceId || permission.resource?.id || '',
        actionId:
          permission.actionId || permission.action?.id || '',
        scope: permission.scope || 'ALL',
      });
    } else {
      setEditingId(null);

      setFormData({
        code: '',
        name: '',
        description: '',
        resourceId: '',
        actionId: '',
        scope: 'ALL',
      });
    }

    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);

    setEditingId(null);

    setFormData({
      code: '',
      name: '',
      description: '',
      resourceId: '',
      actionId: '',
      scope: 'ALL',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
      } else {
        await createMutation.mutateAsync(formData);
      }

      handleCloseForm();
      setCurrentPage(1);
      refetch();
    } catch (error) {
      console.error('Error saving permission:', error);
    }
  };

  // =========================
  // Delete
  // =========================

  const handleDelete = (id: string) => {
    setPermissionToDelete(id);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!permissionToDelete) return;
    try {
      await deleteMutation.mutateAsync(permissionToDelete);
      setCurrentPage(1);
      refetch();
    } catch (error) {
      console.error('Error deleting permission:', error);
    } finally {
      setIsDeleteConfirmOpen(false);
      setPermissionToDelete(null);
    }
  };



  // =========================
  // Search
  // =========================

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedKeyword = searchInput.trim();
    setAppliedSearchTerm(normalizedKeyword);
    setCurrentPage(1);
  };

  // =========================
  // Pagination
  // =========================

  const handlePagination = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div>
      <IamBreadcrumbs currentLabel="Permission Management" />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-on-surface tracking-tight font-headline">
              Quản lý Quyền Hạn
            </h1>

            <p className="text-on-surface/60 text-sm mt-1 font-body">
              Quản lý các quyền hạn và phân quyền trong hệ thống.
            </p>
          </div>

          <button
            className="flex items-center gap-2 bg-primary-brand text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-brand/20 hover:opacity-90 transition-all active:scale-95"
            onClick={() => handleOpenForm()}
            type="button"
          >
            <span className="material-symbols-outlined whitespace-nowrap">
              add
            </span>

            Thêm Quyền
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-inter">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-primary-brand/10 rounded-lg text-primary-brand">
              <span className="material-symbols-outlined fill">
                verified_user
              </span>
            </span>

            <span className="text-xs font-bold text-primary-brand px-2 py-1 bg-primary-brand/10 rounded-full">
              TOTAL
            </span>
          </div>

          <div className="text-2xl font-black font-headline text-on-surface">
            {totalPermissions}
          </div>

          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">
            Tổng số quyền
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-green-100 rounded-lg text-green-600">
              <span className="material-symbols-outlined fill">
                check_circle
              </span>
            </span>

            <span className="text-xs font-bold text-green-600 px-2 py-1 bg-green-100 rounded-full">
              ACTIVE
            </span>
          </div>

          <div className="text-2xl font-black font-headline text-on-surface">
            {activePermissionCount}
          </div>

          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">
            Quyền hoạt động
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/10 p-6 mb-8">
          <form className="flex gap-3" onSubmit={handleSearchSubmit}>
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/30 text-sm">
              search
            </span>

            <input
              type="text"
              placeholder="Tìm kiếm theo code hoặc tên quyền..."
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg text-sm font-bold focus:ring-2 focus:ring-primary-brand/10 transition-all"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-primary-brand text-white rounded-lg text-sm font-bold hover:opacity-90 transition-all active:scale-95 whitespace-nowrap"
          >
            Tìm
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-semibold text-gray-700">
                  Code
                </th>

                <th className="text-left px-6 py-3 font-semibold text-gray-700">
                  Tên
                </th>

                <th className="text-left px-6 py-3 font-semibold text-gray-700">
                  Mô tả
                </th>

                <th className="text-left px-6 py-3 font-semibold text-gray-700">
                  Resource
                </th>

                <th className="text-left px-6 py-3 font-semibold text-gray-700">
                  Action
                </th>

                <th className="text-left px-6 py-3 font-semibold text-gray-700">
                  Trạng thái
                </th>

                <th className="text-center px-6 py-3 font-semibold text-gray-700">
                  Hành động
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
                    </div>
                  </td>
                </tr>
              ) : permissions.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    Không có quyền nào
                  </td>
                </tr>
              ) : (
                permissions.map((permission: any) => (
                  <tr key={permission.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-sm text-gray-900">
                      {permission.code}
                    </td>

                    <td className="px-6 py-4 text-gray-900">
                      {permission.name}
                    </td>

                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {permission.description || '-'}
                    </td>

                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {permission.resourceName ||
                        getResourceName(permission.resourceId)}
                    </td>

                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {permission.actionName ||
                        getActionName(permission.actionId)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex justify-center items-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium ${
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
        <Pagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalPage={totalPages}
          totalElements={totalPermissions}
          handlePagination={handlePagination}
        />
      </div>

      {/* Modal */}

        {/* Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingId ? 'Sửa Quyền' : 'Thêm Quyền'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="flex flex-col max-h-[calc(100vh-120px)]">
          {/* Form Body - Scrollable */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {/* Grid 2 columns layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Code Field */}
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">
                  Code <span className="text-error-brand">*</span>
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      code: e.target.value,
                    })
                  }
                  required
                  disabled={!!editingId}
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg font-body text-sm focus:ring-2 focus:ring-primary-brand/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="VD: USER:READ"
                />
              </div>

              {/* Name Field */}
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">
                  Tên <span className="text-error-brand">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg font-body text-sm focus:ring-2 focus:ring-primary-brand/20 transition-all"
                  placeholder="Tên quyền"
                />
              </div>

              {/* Resource Field */}
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">
                  Resource <span className="text-error-brand">*</span>
                </label>
                <select
                  value={formData.resourceId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      resourceId: e.target.value,
                    })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg font-body text-sm focus:ring-2 focus:ring-primary-brand/20 transition-all"
                >
                  <option value="">-- Chọn Resource --</option>
                  {resources.map((resource) => (
                    <option key={resource.id} value={resource.id}>
                      {resource.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Field */}
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">
                  Action <span className="text-error-brand">*</span>
                </label>
                <select
                  value={formData.actionId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      actionId: e.target.value,
                    })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg font-body text-sm focus:ring-2 focus:ring-primary-brand/20 transition-all"
                >
                  <option value="">-- Chọn Action --</option>
                  {actions.map((action) => (
                    <option key={action.id} value={action.id}>
                      {action.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Scope Field */}
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">
                  Phạm vi <span className="text-error-brand">*</span>
                </label>
                <select
                  value={formData.scope}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      scope: e.target.value as 'OWN' | 'STORE' | 'ALL',
                    })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg font-body text-sm focus:ring-2 focus:ring-primary-brand/20 transition-all"
                >
                  <option value="OWN">Riêng (OWN)</option>
                  <option value="STORE">Cửa hàng (STORE)</option>
                  <option value="ALL">Toàn hệ thống (ALL)</option>
                </select>
              </div>
            </div>

            {/* Description - Full Width */}
            <div className="mt-4 md:col-span-2">
              <label className="block text-sm font-bold text-on-surface mb-2">
                Mô tả
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
                rows={2}
                className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant/10 rounded-lg font-body text-sm focus:ring-2 focus:ring-primary-brand/20 transition-all resize-none"
                placeholder="Mô tả quyền (tùy chọn)"
              />
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="sticky bottom-0 flex items-center gap-3 px-5 py-3 border-t border-outline-variant/10 bg-white">
            <button
              type="button"
              onClick={handleCloseForm}
              className="flex-1 px-4 py-2.5 rounded-lg border border-outline-variant/10 font-bold text-sm text-on-surface hover:bg-surface-container-low transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="flex-1 px-4 py-2.5 rounded-lg bg-primary-brand text-white font-bold text-sm hover:opacity-90 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Đang xử lý...'
                : editingId
                  ? 'Cập nhật Quyền'
                  : 'Tạo Quyền'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setPermissionToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xóa quyền?"
        description="Bạn có chắc chắn muốn xóa quyền hạn này khỏi hệ thống? Hành động này không thể hoàn tác."
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
    </div>
  );
}