import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useResourcesList, useCreateResource, useUpdateResource, useDeleteResource, useRestoreResource, useModules, useResourceCounts } from '../../../hooks/useIAM';
import { Search, Plus, Edit2, Trash2, RotateCcw } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import { Pagination } from '../../../components/common';
import { z } from 'zod';

// Define Zod schema for validation
const resourceSchema = z.object({
  moduleId: z.string().min(1, 'Vui lòng chọn Module'),
  code: z.string().min(1, 'Mã resource không được để trống').max(50, 'Mã resource không được vượt quá 50 ký tự'),
  name: z.string().min(1, 'Tên resource không được để trống').max(255, 'Tên resource không được vượt quá 255 ký tự'),
});

type ResourceFormData = z.infer<typeof resourceSchema>;

export default function ResourceManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initial state from URL
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1);
  const [pageSize] = useState(5);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ResourceFormData>({
    moduleId: '',
    code: '',
    name: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ResourceFormData, string>>>({});
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');
  const [selectedModuleId, setSelectedModuleId] = useState(searchParams.get('moduleId') || '');

  // Sync state to URL
  useEffect(() => {
    const params: any = {};
    if (currentPage > 1) params.page = currentPage.toString();
    if (searchTerm) params.search = searchTerm;
    if (showDeleted) params.deleted = 'true';
    if (selectedModuleId) params.moduleId = selectedModuleId;
    setSearchParams(params, { replace: true });
  }, [currentPage, searchTerm, showDeleted, selectedModuleId, setSearchParams]);

  // Handle search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      if (searchTerm !== (searchParams.get('search') || '')) {
        setCurrentPage(1); // Reset to first page ONLY if search actually changed from URL
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, searchParams]);

  // Queries and Mutations
  const { data: resourcesResponse, isLoading } = useResourcesList({
    page: currentPage, // 1-indexed
    size: pageSize,
    search: debouncedSearch,
    moduleId: selectedModuleId || undefined,
    includeDeleted: showDeleted,
  });

  const { data: modules = [] } = useModules();

  const createMutation = useCreateResource();
  const updateMutation = useUpdateResource();
  const deleteMutation = useDeleteResource();
  const restoreMutation = useRestoreResource();
  const { data: counts } = useResourceCounts();

  // Extract resources from response
  const resources = useMemo(() => {
    if (!resourcesResponse) return [];

    // 1. If it's the Page object directly
    if (resourcesResponse.content && Array.isArray(resourcesResponse.content)) {
      return resourcesResponse.content;
    }

    // 2. If it's the ApiResponse object containing data property (Page object)
    if (resourcesResponse.data) {
      if (Array.isArray(resourcesResponse.data.content)) {
        return resourcesResponse.data.content;
      }
      if (Array.isArray(resourcesResponse.data)) {
        return resourcesResponse.data;
      }
    }

    // 3. Handle array case
    if (Array.isArray(resourcesResponse)) return resourcesResponse;

    return [];
  }, [resourcesResponse]);

  const totalPages = useMemo(() => {
    if (!resourcesResponse) return 1;
    return resourcesResponse.data?.totalPages ?? resourcesResponse.totalPages ?? 1;
  }, [resourcesResponse]);

  const handleOpenForm = (resource?: any) => {
    setErrors({});
    if (resource) {
      setEditingId(resource.id);
      setFormData({
        moduleId: resource.moduleId,
        code: resource.code,
        name: resource.name,
      });
    } else {
      setEditingId(null);
      setFormData({
        moduleId: '',
        code: '',
        name: '',
      });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setErrors({});
  };

  const validate = () => {
    try {
      resourceSchema.parse(formData);
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const formattedErrors: any = {};
        err.issues.forEach((e) => {
          if (e.path[0]) {
            formattedErrors[e.path[0]] = e.message;
          }
        });
        setErrors(formattedErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          data: formData,
        });
        toast.success('Cập nhật resource thành công');
      } else {
        await createMutation.mutateAsync(formData);
        toast.success('Thêm resource thành công');
      }
      handleCloseForm();
    } catch (error: any) {
      console.error('Error saving resource:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu resource');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa resource này?')) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success('Xóa resource thành công');
      } catch (error: any) {
        console.error('Error deleting resource:', error);
        toast.error(error.response?.data?.message || 'Xóa resource thất bại');
      }
    }
  };

  const handleRestore = async (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn khôi phục resource này?')) {
      try {
        await restoreMutation.mutateAsync(id);
        toast.success('Khôi phục resource thành công');
      } catch (error: any) {
        console.error('Error restoring resource:', error);
        toast.error(error.response?.data?.message || 'Khôi phục resource thất bại');
      }
    }
  };

  const handleReset = () => {
    setSearchTerm('');
    setShowDeleted(false);
    setSelectedModuleId('');
    setCurrentPage(1);
  };

  return (
    <div>
      <IamBreadcrumbs
        items={[
          { label: 'System', to: '/dashboard' },
          { label: 'Roles & Permissions', to: '/iam/roles' },
        ]}
        currentLabel="Resource Management"
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quản lý Resource</h1>
            <p className="mt-2 text-gray-600 max-w-2xl">
              Quản lý danh sách các resource trong hệ thống, bao gồm tìm kiếm, thêm, sửa và xóa.
            </p>
          </div>
          <div className="flex items-center gap-2 sm:shrink-0">
            <button
              onClick={() => {
                setShowDeleted(prev => !prev);
                setCurrentPage(1);
              }}
              className={`p-2 rounded-lg border transition-colors flex items-center gap-2 ${showDeleted
                ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
            >
              <Trash2 className="w-5 h-5" />
              {showDeleted && <span className="text-sm font-medium">Đang xem thùng rác</span>}
            </button>
            <button
              onClick={() => handleOpenForm()}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus className="w-5 h-5" />
              <span>Thêm Resource</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng Resource</p>
                <p className="text-2xl font-bold text-gray-900">
                  {counts?.total ?? 0}
                </p>
              </div>
              <div className="text-3xl text-blue-600">📄</div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Hoạt động</p>
                <p className="text-2xl font-bold text-gray-900">
                  {counts?.active ?? 0}
                </p>
              </div>
              <div className="text-3xl text-green-600">✓</div>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đã xóa</p>
                <p className="text-2xl font-bold text-gray-900">
                  {counts?.deleted ?? 0}
                </p>
              </div>
              <div className="text-3xl text-red-600">🗑️</div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm resource..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none transition-all"
              />
            </div>

            {/* Module Filter Dropdown */}
            <div className="w-full sm:w-64">
              <select
                value={selectedModuleId}
                onChange={(e) => {
                  setSelectedModuleId(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand outline-none transition-all appearance-none bg-white cursor-pointer"
              >
                <option value="">Tất cả Module</option>
                {modules.map((module: any) => (
                  <option key={module.id} value={module.id}>
                    {module.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleReset}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium whitespace-nowrap"
            >
              Đặt lại
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Mã Resource
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Tên Resource
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Tên Module
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Thao Tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
                      </div>
                    </td>
                  </tr>
                ) : resources.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                      Không tìm thấy resource nào
                    </td>
                  </tr>
                ) : (
                  resources.map((resource: any) => (
                    <tr key={resource.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{resource.code}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{resource.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {resource.moduleName || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {resource.deletedAt ? 'Đã xóa' : 'Hoạt động'}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <div className="flex items-center justify-end gap-2">
                          {resource.deletedAt ? (
                            <button
                              onClick={() => handleRestore(resource.id)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Khôi phục"
                            >
                              <RotateCcw className="w-5 h-5" />
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => handleOpenForm(resource)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Chỉnh sửa"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDelete(resource.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Xóa"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </>
                          )}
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
            totalElements={resourcesResponse?.data?.totalElements ?? resourcesResponse?.totalElements ?? resources.length}
            handlePagination={(page) => setCurrentPage(page)}
          />
        </div>
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingId ? 'Cập Nhật Resource' : 'Thêm Resource Mới'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Module <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.moduleId}
              onChange={(e) => setFormData({ ...formData, moduleId: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.moduleId ? 'border-red-500' : 'border-gray-300'
                }`}
            >
              <option value="">-- Chọn Module --</option>
              {modules.map((m: any) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.code})
                </option>
              ))}
            </select>
            {errors.moduleId && <p className="mt-1 text-xs text-red-500">{errors.moduleId}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mã Resource (Code) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              disabled={!!editingId}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.code ? 'border-red-500' : 'border-gray-300'
                } ${editingId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              placeholder="VD: USER, ROLE, etc."
            />
            {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên Resource <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Tên resource"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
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
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              )}
              {editingId ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
