import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useModulesList, useCreateModule, useUpdateModule, useDeleteModule, useRestoreModule, useModuleCounts } from '../../../hooks/useIAM';
import { Search, Plus, Edit2, Trash2, RotateCcw } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import ConfirmModal from '../../../components/common/ConfirmModal';
import { Pagination } from '../../../components/common';
import { z } from 'zod';

// Define Zod schema for validation
const moduleSchema = z.object({
  code: z.string().min(1, 'Mã module không được để trống').max(50, 'Mã module không được vượt quá 50 ký tự'),
  name: z.string().min(1, 'Tên module không được để trống').max(255, 'Tên module không được vượt quá 255 ký tự'),
  description: z.string().optional(),
});

type ModuleFormData = z.infer<typeof moduleSchema>;

export default function ModuleManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initial state from URL
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1);
  const [pageSize] = useState(5);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ModuleFormData>({
    code: '',
    name: '',
    description: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ModuleFormData, string>>>({});
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');
  
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    variant: 'danger' | 'warning' | 'info' | 'success';
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    description: '',
    variant: 'info',
    onConfirm: () => {},
  });

  // Sync state to URL
  useEffect(() => {
    const params: any = {};
    if (currentPage > 1) params.page = currentPage.toString();
    if (searchTerm) params.search = searchTerm;
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [currentPage, searchTerm, showDeleted, setSearchParams]);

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
  const { data: modulesResponse, isLoading } = useModulesList({
    page: currentPage,
    size: pageSize,
    search: debouncedSearch,
    includeDeleted: showDeleted,
  });

  const createMutation = useCreateModule();
  const updateMutation = useUpdateModule();
  const deleteMutation = useDeleteModule();
  const restoreMutation = useRestoreModule();
  const { data: counts } = useModuleCounts();

  // Extract modules from response
  const modules = useMemo(() => {
    if (!modulesResponse) return [];

    // 1. If it's the Page object directly (data field from ApiResponse)
    if (modulesResponse.content && Array.isArray(modulesResponse.content)) {
      return modulesResponse.content;
    }

    // 2. If it's the ApiResponse object containing data property (Page object)
    if (modulesResponse.data) {
      if (Array.isArray(modulesResponse.data.content)) {
        return modulesResponse.data.content;
      }
      if (Array.isArray(modulesResponse.data)) {
        return modulesResponse.data;
      }
    }

    // 3. Handle array case
    if (Array.isArray(modulesResponse)) return modulesResponse;

    return [];
  }, [modulesResponse]);

  const totalPages = useMemo(() => {
    if (!modulesResponse) return 1;
    return modulesResponse.data?.totalPages ?? modulesResponse.totalPages ?? 1;
  }, [modulesResponse]);

  const handleOpenForm = (module?: any) => {
    setErrors({});
    if (module) {
      setEditingId(module.id);
      setFormData({
        code: module.code,
        name: module.name,
        description: module.description || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        code: '',
        name: '',
        description: '',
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
      moduleSchema.parse(formData);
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
          data: {
            name: formData.name,
            description: formData.description,
          },
        });
        toast.success('Cập nhật module thành công');
      } else {
        await createMutation.mutateAsync(formData);
        toast.success('Thêm module thành công');
      }
      handleCloseForm();
    } catch (error: any) {
      console.error('Error saving module:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu module');
    }
  };

  const handleDelete = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Xác nhận xóa module?',
      description: 'Bạn có chắc chắn muốn xóa module này? Hành động này sẽ chuyển module vào thùng rác.',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteMutation.mutateAsync(id);
          toast.success('Xóa module thành công');
        } catch (error: any) {
          console.error('Error deleting module:', error);
          toast.error(error.response?.data?.message || 'Xóa module thất bại');
        } finally {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleRestore = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Xác nhận khôi phục?',
      description: 'Bạn có chắc chắn muốn khôi phục module này?',
      variant: 'success',
      onConfirm: async () => {
        try {
          await restoreMutation.mutateAsync(id);
          toast.success('Khôi phục module thành công');
        } catch (error: any) {
          console.error('Error restoring module:', error);
          toast.error(error.response?.data?.message || 'Khôi phục module thất bại');
        } finally {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleReset = () => {
    setSearchTerm('');
    setShowDeleted(false);
    setCurrentPage(1);
  };

  return (
    <div>
      <IamBreadcrumbs
        items={[
          { label: 'System', to: '/dashboard' },
          { label: 'Roles & Permissions', to: '/iam/roles' },
        ]}
        currentLabel="Module Management"
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quản lý Module</h1>
            <p className="mt-2 text-gray-600 max-w-2xl">
              Quản lý danh sách các module trong hệ thống, bao gồm tìm kiếm, thêm, sửa và xóa.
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
              <span>Thêm Module</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng Module</p>
                <p className="text-2xl font-bold text-gray-900">
                  {counts?.total ?? 0}
                </p>
              </div>
              <div className="text-3xl text-blue-600">📦</div>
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
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-2 border border-gray-100 focus-within:border-blue-300 focus-within:ring-1 focus-within:ring-blue-300 transition-all">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm theo mã hoặc tên module..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-900 placeholder-gray-400"
              />
            </div>
            <button
              onClick={handleReset}
              className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors flex items-center gap-2 font-medium"
              title="Đặt lại bộ lọc"
            >
              <RotateCcw className="w-4 h-4" />
              Làm mới
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Mã Module
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Tên Module
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Mô Tả
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Trạng Thái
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
                ) : modules.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                      <div className="py-8">
                        <p className="text-lg font-medium text-gray-400">Không tìm thấy module nào</p>
                        <p className="text-sm text-gray-400">Thử thay đổi từ khóa tìm kiếm hoặc thêm module mới.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  modules.map((module: any) => (
                    <tr key={module.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-sm text-gray-900">
                        {module.code}
                      </td>
                      <td className="px-6 py-4 text-gray-900 font-medium">{module.name}</td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {module.description || '-'}
                      </td>
                      <td className="px-6 py-4">
                        {module.deletedAt ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                            Đã xóa
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                            Hoạt động
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {module.deletedAt ? (
                            <button
                              onClick={() => handleRestore(module.id)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Khôi phục"
                            >
                              <RotateCcw className="w-5 h-5" />
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => handleOpenForm(module)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Chỉnh sửa"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDelete(module.id)}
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
            totalElements={modulesResponse?.data?.totalElements ?? modulesResponse?.totalElements ?? modules.length}
            handlePagination={(page) => setCurrentPage(page)}
          />
        </div>
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingId ? 'Cập Nhật Module' : 'Thêm Module Mới'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mã Module (Code) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              disabled={!!editingId}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.code ? 'border-red-500' : 'border-gray-300'
                } ${editingId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              placeholder="VD: MODULE_IAM"
            />
            {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên Module <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Tên module"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Mô tả về module này"
              rows={3}
            />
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
      
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        description={confirmModal.description}
        variant={confirmModal.variant}
        isLoading={deleteMutation.isPending || restoreMutation.isPending}
      />
    </div>
  );
}
