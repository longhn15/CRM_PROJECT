import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ConfirmModal from '../../../components/common/ConfirmModal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import {
  useCategorySearch,
  useParentCategories,
  useDeleteCategory,
  useRestoreCategory,
} from '../../../hooks/useCatalog';
import { Category, CategoryListResponse } from '../../../types/catalog';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';
import { Edit, Trash2, RotateCcw, Eye } from 'lucide-react';
import CategoryDetailModal from '../components/CategoryDetailModal';
import CategoryForm from '../components/CategoryForm';

export default function CategoryManagementPage() {
  type FormMode = 'create' | 'edit';

  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [parentFilter, setParentFilter] = useState<string>(searchParams.get('parent') || '');

  const { data: CategorysData, isLoading, isFetching } = useCategorySearch({
    page,
    size,
    keyword: appliedSearchTerm,
    status: statusFilter || undefined,
    parentId: parentFilter || undefined,
    includeDeleted: showDeleted,
  }) as {
    data?: CategoryListResponse;
    isLoading: boolean;
    isFetching: boolean;
  };

  // Fetch parent categories (categories that have children) for filter dropdown
  const { data: parentCategoriesData } = useParentCategories() as { data?: Category[] };
  const parentCategories = parentCategoriesData ?? [];

  const deleteCategoryMutation = useDeleteCategory();
  const restoreCategoryMutation = useRestoreCategory();

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const Categorys = (CategorysData?.content ?? []) as Category[];
  const totalPages = CategorysData?.totalPages ?? 0;
  const totalFilteredCategorys = CategorysData?.totalElements ?? 0;

  const handleSearchSubmit = () => {
    setAppliedSearchTerm(searchInput.trim());
    setPage(1);
  };

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchInput.trim();
      if (normalized !== appliedSearchTerm) {
        setAppliedSearchTerm(normalized);
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, appliedSearchTerm]);

  // Sync to URL
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (statusFilter && !showDeleted) params.status = statusFilter;
    if (parentFilter && !showDeleted) params.parent = parentFilter;
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, statusFilter, parentFilter, showDeleted, setSearchParams]);

  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedCategory(null);
    setIsFormOpen(true);
  };

  const handleOpenView = (category: Category) => {
    setSelectedCategory(category);
    setIsViewModalOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setFormMode('edit');
    setSelectedCategory(category);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setFormMode('create');
    setSelectedCategory(null);
  };

  const handleOpenDelete = (category: Category) => {
    setSelectedCategory(category);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (category: Category) => {
    setSelectedCategory(category);
    setShowRestoreModal(true);
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategory) return;
    try {
      await deleteCategoryMutation.mutateAsync(selectedCategory.id);
      setShowDeleteModal(false);
    } catch (error: any) {
      // handled by mutation
    }
  };

  const handleRestoreCategory = async () => {
    if (!selectedCategory) return;
    try {
      await restoreCategoryMutation.mutateAsync(selectedCategory.id);
      setShowRestoreModal(false);
    } catch (error: any) {
      // handled by mutation
    }
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setParentFilter('');
    setShowDeleted(false);
    setPage(1);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Hoạt động';
      case 'INACTIVE': return 'Ngừng hoạt động';
      case 'DELETED': return 'Đã xóa';
      default: return status;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-success-brand/10 text-success-brand';
      case 'INACTIVE':
        return 'bg-on-surface/5 text-on-surface/40';
      case 'DELETED':
        return 'bg-error-brand/10 text-error-brand';
      default:
        return 'bg-on-surface/5 text-on-surface/40';
    }
  };

  return (
    <>
      <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto font-inter bg-slate-50/50 min-h-screen">
        <IamBreadcrumbs items={[{ label: 'System', to: '/dashboard' }]} currentLabel="Category Management" />
        <div className="space-y-6">
          <div className="bg-white rounded-[32px] p-6 border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all duration-300">
            <div className="space-y-1">
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Danh mục sản phẩm
              </h1>
              <p className="text-xs md:text-sm text-slate-500 mt-1">Quản lý cấu trúc danh mục, phân loại sản phẩm.</p>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                onClick={() => {
                  const nextShowDeleted = !showDeleted;
                  setShowDeleted(nextShowDeleted);
                  setStatusFilter('');
                  setPage(1);
                }}
                className={`p-2.5 rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer ${showDeleted
                  ? 'bg-error-brand/10 border-error-brand/20 text-error-brand hover:bg-error-brand/20'
                  : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                  }`}
                title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
              >
                <span className="material-symbols-outlined">delete</span>
                {showDeleted && <span className="text-sm font-bold">Đang xem thùng rác</span>}
              </button>
              <button
                className="flex items-center justify-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 cursor-pointer"
                onClick={handleOpenCreate}
                type="button"
              >
                <span className="material-symbols-outlined whitespace-nowrap">add</span>
                Tạo danh mục
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 transition-all duration-500 space-y-4">
            {/* Row 1: Search Input & Reset Button */}
            <div className="flex flex-col md:flex-row gap-4 items-center w-full">
              <div className="flex-1 w-full group relative">
                <SearchInput
                  placeholder="Tìm kiếm danh mục theo mã, tên..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                />
              </div>

              <button
                onClick={handleReset}
                className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm whitespace-nowrap cursor-pointer"
                title="Đặt lại bộ lọc"
              >
                <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">restart_alt</span>
                <span className="hidden lg:inline">Làm mới bộ lọc</span>
              </button>
            </div>

            {/* Row 2: Grid for Parent Category & Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
              {/* Parent Category Filter */}
              <div className="w-full relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">folder_open</span>
                </div>
                <select
                  className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                  onChange={(e) => {
                    setParentFilter(e.target.value);
                    setPage(1);
                  }}
                  value={parentFilter}
                  disabled={showDeleted}
                >
                  <option value="">Tất cả danh mục cha</option>
                  {parentCategories.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>

              {/* Status Filter */}
              <div className="w-full relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">filter_list</span>
                </div>
                <select
                  className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  value={statusFilter}
                  disabled={showDeleted}
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="INACTIVE">Ngừng hoạt động</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
            {isFetching && (
              <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
                <span>Đang tải dữ liệu...</span>
              </div>
            )}

            {isLoading && !CategorysData ? (
              <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
              </div>
            ) : Categorys.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-brand text-[32px]">
                    folder
                  </span>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-bold text-on-surface">Không tìm thấy danh mục nào</p>
                  <p className="text-sm text-on-surface/50">
                    Thử thay đổi bộ lọc hoặc tạo danh mục mới.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto pb-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low/50">
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Mã danh mục</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Tên danh mục</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Danh mục cha</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Mô tả</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Trạng thái</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-on-surface/40 font-be-vietnam">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                      {Categorys.map((category: Category) => (
                        <tr key={category.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                          <td className="px-6 py-4 text-sm font-bold text-on-surface whitespace-nowrap">
                            {category.code}
                          </td>
                          <td className="px-6 py-4 text-sm text-on-surface/70 font-medium">
                            {category.name}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-on-surface/70 font-medium">
                            {category.parentName || '—'}
                          </td>
                          <td className="px-6 py-4 text-sm text-on-surface/70">
                            <div className="whitespace-nowrap truncate max-w-[200px]" title={category.description}>
                              {category.description || '—'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(category.status)}`}>
                              {getStatusLabel(category.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <ActionMenu
                              data={category}
                              actions={(() => {
                                if (category.status === 'DELETED') {
                                  return [
                                    {
                                      label: 'Khôi phục danh mục',
                                      icon: <RotateCcw className="w-4 h-4" />,
                                      onClick: (c) => handleOpenRestore(c),
                                      color: 'success',
                                    },
                                  ];
                                }

                                const actions: MenuAction[] = [
                                  {
                                    label: 'Xem chi tiết',
                                    icon: <Eye className="w-4 h-4" />,
                                    onClick: (c) => handleOpenView(c),
                                    color: 'default',
                                  },
                                  {
                                    label: 'Chỉnh sửa thông tin',
                                    icon: <Edit className="w-4 h-4" />,
                                    onClick: (c) => handleOpenEdit(c),
                                    color: 'info',
                                  },
                                  {
                                    label: 'Xóa danh mục',
                                    icon: <Trash2 className="w-4 h-4" />,
                                    onClick: (c) => handleOpenDelete(c),
                                    color: 'error',
                                  }
                                ];

                                return actions;
                              })()}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t bg-surface-container-lowest/50 border-outline-variant/10">
                  <Pagination
                    currentPage={page}
                    pageSize={size}
                    totalPage={totalPages}
                    totalElements={totalFilteredCategorys}
                    handlePagination={setPage}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* View Details Modal */}
      <CategoryDetailModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        selectedCategory={selectedCategory}
        getStatusLabel={getStatusLabel}
        getStatusBadgeColor={getStatusBadgeColor}
      />

      {/* Shared Create/Edit Form Modal */}
      <CategoryForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        formMode={formMode}
        selectedCategory={selectedCategory}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteCategory}
        title="Xác nhận xóa danh mục"
        description={`Bạn có chắc chắn muốn xóa danh mục ${selectedCategory?.name}?`}
        confirmLabel={deleteCategoryMutation.isPending ? 'Đang xóa...' : 'Xác nhận xóa'}
        variant="danger"
        isLoading={deleteCategoryMutation.isPending}
      />

      {/* Restore Confirmation Modal */}
      <ConfirmModal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        onConfirm={handleRestoreCategory}
        title="Xác nhận khôi phục"
        description={`Bạn có muốn khôi phục danh mục ${selectedCategory?.name}?`}
        confirmLabel={restoreCategoryMutation.isPending ? 'Đang khôi phục...' : 'Khôi phục'}
        variant="success"
        isLoading={restoreCategoryMutation.isPending}
      />
    </>
  );
}
