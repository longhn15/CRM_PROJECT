import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useActionsList, useCreateAction, useUpdateAction, useDeleteAction, useRestoreAction, useActionCounts } from '../../../hooks/useIAM';
import { Search, Plus, Edit2, Trash2, RotateCcw } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import ConfirmModal from '../../../components/common/ConfirmModal';
import { Pagination } from '../../../components/common';
import { z } from 'zod';

// Define Zod schema for validation
const actionSchema = z.object({
  code: z.string().min(1, 'Mã action không được để trống').max(50, 'Mã action không được vượt quá 50 ký tự'),
  name: z.string().min(1, 'Tên action không được để trống').max(255, 'Tên action không được vượt quá 255 ký tự'),
});

type ActionFormData = z.infer<typeof actionSchema>;

export default function ActionManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initial state from URL
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1);
  const [pageSize] = useState(5);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ActionFormData>({
    code: '',
    name: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ActionFormData, string>>>({});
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
  const { data: actionsResponse, isLoading } = useActionsList({
    page: currentPage, // Backend handles 1-based to 0-based conversion
    size: pageSize,
    search: debouncedSearch,
    includeDeleted: showDeleted,
  });

  const createMutation = useCreateAction();
  const updateMutation = useUpdateAction();
  const deleteMutation = useDeleteAction();
  const restoreMutation = useRestoreAction();
  const { data: counts } = useActionCounts();

  // Extract actions from response
  const actions = useMemo(() => {
    if (!actionsResponse) return [];

    // If it's the ApiResponse object containing data property (Page object)
    if (actionsResponse.data) {
      if (Array.isArray(actionsResponse.data.content)) {
        return actionsResponse.data.content;
      }
      if (Array.isArray(actionsResponse.data)) {
        return actionsResponse.data;
      }
    }

    // If it's the Page object directly
    if (actionsResponse.content && Array.isArray(actionsResponse.content)) {
      return actionsResponse.content;
    }

    // Handle array case
    if (Array.isArray(actionsResponse)) return actionsResponse;

    return [];
  }, [actionsResponse]);

  const totalPages = useMemo(() => {
    if (!actionsResponse) return 1;
    return actionsResponse.data?.totalPages ?? actionsResponse.totalPages ?? 1;
  }, [actionsResponse]);

  const handleOpenForm = (action?: any) => {
    setErrors({});
    if (action) {
      setEditingId(action.id);
      setFormData({
        code: action.code,
        name: action.name,
      });
    } else {
      setEditingId(null);
      setFormData({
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
      actionSchema.parse(formData);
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
          },
        });
        toast.success('Cập nhật action thành công');
      } else {
        await createMutation.mutateAsync(formData);
        toast.success('Thêm action thành công');
      }
      handleCloseForm();
    } catch (error: any) {
      console.error('Error saving action:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi lưu action');
    }
  };

  const handleDelete = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Xác nhận xóa action?',
      description: 'Bạn có chắc chắn muốn xóa action này? Hành động này sẽ chuyển action vào thùng rác.',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteMutation.mutateAsync(id);
          toast.success('Xóa action thành công');
        } catch (error: any) {
          console.error('Error deleting action:', error);
          toast.error(error.response?.data?.message || 'Xóa action thất bại');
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
      description: 'Bạn có chắc chắn muốn khôi phục action này?',
      variant: 'success',
      onConfirm: async () => {
        try {
          await restoreMutation.mutateAsync(id);
          toast.success('Khôi phục action thành công');
        } catch (error: any) {
          console.error('Error restoring action:', error);
          toast.error(error.response?.data?.message || 'Khôi phục action thất bại');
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
        currentLabel="Action Management"
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quản lý Action</h1>
            <p className="mt-2 text-gray-600 max-w-2xl">
              Quản lý danh sách các hành động (Action) trong hệ thống, bao gồm tìm kiếm, thêm, sửa và xóa.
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
              {showDeleted && <span className="text-sm font-medium whitespace-nowrap">Đang xem thùng rác</span>}
            </button>
            <button
              onClick={() => handleOpenForm()}
              className="whitespace-nowrap flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus className="w-5 h-5" />
              <span>Thêm Action</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng Action</p>
                <p className="text-2xl font-bold text-gray-900">
                  {counts?.total ?? 0}
                </p>
              </div>
              <div className="text-3xl text-blue-600">⚡</div>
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
                placeholder="Tìm kiếm theo mã hoặc tên action..."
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
                    Mã Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Tên Action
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
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
                      </div>
                    </td>
                  </tr>
                ) : actions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-gray-500">
                      <div className="py-8">
                        <p className="text-lg font-medium text-gray-400">Không tìm thấy action nào</p>
                        <p className="text-sm text-gray-400">Thử thay đổi từ khóa tìm kiếm hoặc thêm action mới.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  actions.map((action: any) => (
                    <tr key={action.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-sm text-gray-900">
                        {action.code}
                      </td>
                      <td className="px-6 py-4 text-gray-900 font-medium">{action.name}</td>
                      <td className="px-6 py-4">
                        {action.deletedAt ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                            Đã xóa
                          </span>
                        ) : (
                          <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                            Hoạt động
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {action.deletedAt ? (
                            <button
                              onClick={() => handleRestore(action.id)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Khôi phục"
                            >
                              <RotateCcw className="w-5 h-5" />
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => handleOpenForm(action)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Chỉnh sửa"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDelete(action.id)}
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
            totalElements={actionsResponse?.data?.totalElements ?? actionsResponse?.totalElements ?? actions.length}
            handlePagination={(page) => setCurrentPage(page)}
          />
        </div>
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingId ? 'Cập Nhật Action' : 'Thêm Action Mới'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mã Action (Code) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              disabled={!!editingId}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.code ? 'border-red-500' : 'border-gray-300'
                } ${editingId ? 'bg-gray-100 cursor-not-allowed' : ''}`}
              placeholder="VD: READ, WRITE, DELETE"
            />
            {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên Action <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
              placeholder="Tên action"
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
