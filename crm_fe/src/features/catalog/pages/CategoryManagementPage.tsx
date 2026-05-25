import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import {
  useCategorySearch,
  useParentCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  useRestoreCategory,
} from '../../../hooks/useCatalog';
import { Category, CreateCategoryRequest, UpdateCategoryRequest, CategoryListResponse } from '../../../types/catalog';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';
import { Edit, Trash2, RotateCcw, Eye, FolderOpen } from 'lucide-react';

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

  // Fetch all active Categorys for tree selection (unpaginated/large size)
  const { data: allActiveCategorysData } = useCategorySearch({
    size: 1000,
    status: 'ACTIVE',
  }) as { data?: CategoryListResponse };

  // Fetch parent categories (categories that have children) for filter dropdown
  const { data: parentCategoriesData } = useParentCategories() as { data?: Category[] };
  const parentCategories = parentCategoriesData ?? [];

  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();
  const restoreCategoryMutation = useRestoreCategory();

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    status: 'ACTIVE',
    parentId: '',
  });

  const Categorys = (CategorysData?.content ?? []) as Category[];
  const totalPages = CategorysData?.totalPages ?? 0;
  const totalFilteredCategorys = CategorysData?.totalElements ?? 0;

  // Build tree options for Parent ID selection
  const allActiveCategorys = (allActiveCategorysData?.content ?? []) as Category[];
  const buildTreeOptions = (Categorys: Category[], parentId: string | null = null, level: number = 0): { id: string, name: string, level: number }[] => {
    const result: { id: string, name: string, level: number }[] = [];
    const children = Categorys.filter(c => c.parentId === parentId || (parentId === null && !c.parentId));

    children.forEach(child => {
      result.push({ id: child.id, name: child.name, level });
      result.push(...buildTreeOptions(Categorys, child.id, level + 1));
    });

    return result;
  };
  const CategoryTreeOptions = buildTreeOptions(allActiveCategorys);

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
    setFormData({
      code: '',
      name: '',
      description: '',
      status: 'ACTIVE',
      parentId: '',
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleOpenView = (Category: Category) => {
    setSelectedCategory(Category);
    setIsViewModalOpen(true);
  };

  const handleOpenEdit = (Category: Category) => {
    setFormMode('edit');
    setSelectedCategory(Category);
    setFormData({
      code: Category.code,
      name: Category.name,
      description: Category.description || '',
      status: Category.status,
      parentId: Category.parentId || '',
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setFormErrors({});
    setFormMode('create');
    setSelectedCategory(null);
  };

  const handleOpenDelete = (Category: Category) => {
    setSelectedCategory(Category);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (Category: Category) => {
    setSelectedCategory(Category);
    setShowRestoreModal(true);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!openMenuId) return;
      const target = e.target as HTMLElement;
      if (!target.closest(`[data-menuid="${openMenuId}"]`)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [openMenuId]);

  const validateForm = (data: typeof formData, mode: FormMode): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (mode === 'create' && !data.code.trim()) errors.code = 'Mã danh mục bắt buộc';
    if (!data.name.trim()) errors.name = 'Tên danh mục bắt buộc';
    return errors;
  };

  const mapBackendErrorsToForm = (error: any): Record<string, string> => {
    const backendErrors =
      (error?.response?.data?.errors as Record<string, string> | undefined) ||
      (error?.response?.data?.data?.errors as Record<string, string> | undefined);
    if (!backendErrors) return {};

    const mapped: Record<string, string> = {};
    const unknownErrors: string[] = [];
    const knownFormKeys = new Set(['code', 'name', 'description', 'status', 'parentId']);

    Object.entries(backendErrors).forEach(([key, value]) => {
      if (knownFormKeys.has(key)) {
        mapped[key] = value;
      } else {
        unknownErrors.push(`${key}: ${value}`);
      }
    });

    if (unknownErrors.length > 0) {
      mapped.general = unknownErrors.join(' | ');
    }

    return mapped;
  };

  const getBackendErrorMessage = (error: any, fallback: string): string => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.data?.message ||
      error?.message ||
      fallback
    );
  };

  const handleCreateCategory = async (shouldClose = true) => {
    setFormErrors({});
    const errors = validateForm(formData, 'create');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    const createPayload: CreateCategoryRequest = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      status: formData.status,
      parentId: formData.parentId || undefined,
    };
    try {
      await createCategoryMutation.mutateAsync(createPayload);
      if (shouldClose) {
        handleCloseForm();
      } else {
        setFormData({
          code: '',
          name: '',
          description: '',
          status: 'ACTIVE',
          parentId: '',
        });
        setFormErrors({});
      }
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Tạo danh mục thất bại') });
      }
    }
  };

  const handleUpdateCategory = async () => {
    if (!selectedCategory) return;
    setFormErrors({});
    const errors = validateForm(formData, 'edit');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const updateData: UpdateCategoryRequest = {
      name: formData.name.trim(),
      description: formData.description.trim() || undefined,
      status: formData.status,
      parentId: formData.parentId || undefined,
    };

    try {
      await updateCategoryMutation.mutateAsync({
        categoryId: selectedCategory.id,
        data: updateData,
      });
      handleCloseForm();
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Cập nhật danh mục thất bại') });
      }
    }
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategory) return;
    try {
      await deleteCategoryMutation.mutateAsync(selectedCategory.id);
      setShowDeleteModal(false);
    } catch (error: any) {
      // toast will be handled by the hook
    }
  };

  const handleRestoreCategory = async () => {
    if (!selectedCategory) return;
    try {
      await restoreCategoryMutation.mutateAsync(selectedCategory.id);
      setShowRestoreModal(false);
    } catch (error: any) {
      // toast will be handled by the hook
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
      <div>
        <IamBreadcrumbs items={[{ label: 'System', to: '/dashboard' }]} currentLabel="Category Management" />
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-[1fr_auto] items-end md:items-center">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">Danh mục sản phẩm</h1>
              <p className="mt-1 text-sm text-on-surface/60 font-body">Quản lý cấu trúc danh mục, phân loại sản phẩm.</p>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                onClick={() => {
                  const nextShowDeleted = !showDeleted;
                  setShowDeleted(nextShowDeleted);
                  setStatusFilter('');
                  setPage(1);
                }}
                className={`p-2 rounded-xl border transition-all flex items-center justify-center gap-2 ${showDeleted
                  ? 'bg-error-brand/10 border-error-brand/20 text-error-brand hover:bg-error-brand/20'
                  : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                  }`}
                title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
              >
                <span className="material-symbols-outlined">delete</span>
                {showDeleted && <span className="text-sm font-bold">Đang xem thùng rác</span>}
              </button>
              <button
                className="flex items-center justify-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95"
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
                className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm whitespace-nowrap"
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
                      {Categorys.map((Category: Category) => (
                        <tr key={Category.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                          <td className="px-6 py-4 text-sm font-bold text-on-surface whitespace-nowrap">
                            {Category.code}
                          </td>
                          <td className="px-6 py-4 text-sm text-on-surface/70 font-medium">
                            {Category.name}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-on-surface/70 font-medium">
                            {Category.parentName || '—'}
                          </td>
                          <td className="px-6 py-4 text-sm text-on-surface/70">
                            <div className="whitespace-nowrap truncate max-w-[200px]" title={Category.description}>
                              {Category.description || '—'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(Category.status)}`}>
                              {getStatusLabel(Category.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <ActionMenu
                              data={Category}
                              actions={(() => {
                                if (Category.status === 'DELETED') {
                                  return [
                                    {
                                      label: 'Khôi phục danh mục',
                                      icon: <RotateCcw className="w-4 h-4" />,
                                      onClick: (c) => handleOpenRestore(c),
                                      color: 'success',
                                      requiredPermission: 'CATEGORY:RESTORE',
                                    },
                                  ];
                                }

                                const actions: MenuAction[] = [
                                  {
                                    label: 'Xem chi tiết',
                                    icon: <Eye className="w-4 h-4" />,
                                    onClick: (c) => handleOpenView(c),
                                    color: 'default',
                                    requiredPermission: 'CATEGORY:READ',
                                  },
                                  {
                                    label: 'Chỉnh sửa thông tin',
                                    icon: <Edit className="w-4 h-4" />,
                                    onClick: (c) => handleOpenEdit(c),
                                    color: 'info',
                                    requiredPermission: 'CATEGORY:UPDATE',
                                  },
                                  {
                                    label: 'Xóa danh mục',
                                    icon: <Trash2 className="w-4 h-4" />,
                                    onClick: (c) => handleOpenDelete(c),
                                    color: 'error',
                                    requiredPermission: 'CATEGORY:DELETE',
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
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Thông tin chi tiết danh mục"
        size="2xl"
        footer={
          <div className="flex justify-end w-full">
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="px-6 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              Đóng
            </button>
          </div>
        }
      >
        <div className="p-6 md:p-8">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
            <div className="p-8 bg-slate-50/50 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <FolderOpen className="w-5 h-5 text-primary-brand" />
                <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin danh mục</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Mã danh mục</label>
                  <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                    {selectedCategory?.code || '—'}
                  </div>
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Tên danh mục</label>
                  <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                    {selectedCategory?.name || '—'}
                  </div>
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Mô tả</label>
                  <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700 min-h-[80px]">
                    {selectedCategory?.description || '—'}
                  </div>
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Danh mục cha</label>
                  <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                    {selectedCategory?.parentName ? selectedCategory.parentName : '—'}
                  </div>
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Trạng thái</label>
                  <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center">
                    {selectedCategory ? (
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(selectedCategory.status)}`}>
                        {getStatusLabel(selectedCategory.status)}
                      </span>
                    ) : '—'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Shared Create/Edit Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={formMode === 'create' ? 'Tạo danh mục mới' : 'Chỉnh sửa danh mục'}
        size="2xl"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/50 hover:text-error-brand hover:bg-error-brand/5 transition-all"
              onClick={handleCloseForm}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              disabled={formMode === 'create' ? createCategoryMutation.isPending : updateCategoryMutation.isPending}
              onClick={formMode === 'create' ? () => handleCreateCategory(true) : handleUpdateCategory}
              type="button"
            >
              {formMode === 'create'
                ? (createCategoryMutation.isPending ? 'Đang tạo...' : 'Tạo danh mục')
                : (updateCategoryMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật')}
            </button>
          </div>
        }
      >
        <div className="p-6 md:p-8 space-y-6">
          {formErrors.general ? (
            <div className="rounded-xl border border-error-brand/20 bg-error-brand/5 px-4 py-3 text-sm text-error-brand flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{formErrors.general}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-[13px] font-bold text-slate-700 mb-2">Mã danh mục <span className="text-error-brand">*</span></label>
              <input
                type="text"
                disabled={formMode === 'edit'}
                className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.code
                  ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                  : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                  } ${formMode === 'edit' ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''}`}
                placeholder="Ví dụ: LAPTOP"
                value={formData.code}
                onChange={(e) => {
                  setFormData({ ...formData, code: e.target.value.toUpperCase() });
                  if (formErrors.code) setFormErrors({ ...formErrors, code: '' });
                }}
              />
              {formErrors.code && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.code}</p>}
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-[13px] font-bold text-slate-700 mb-2">Tên danh mục <span className="text-error-brand">*</span></label>
              <input
                type="text"
                className={`w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none ${formErrors.name
                  ? 'border-error-brand/40 bg-error-brand/5 focus:border-error-brand focus:ring-4 focus:ring-error-brand/10'
                  : 'border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10'
                  }`}
                placeholder="Ví dụ: Máy tính xách tay"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
                }}
              />
              {formErrors.name && <p className="mt-2 text-xs font-bold text-error-brand">{formErrors.name}</p>}
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-[13px] font-bold text-slate-700 mb-2">Mô tả</label>
              <textarea
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 text-sm transition-all outline-none resize-none"
                placeholder="Mô tả chi tiết về danh mục..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-[13px] font-bold text-slate-700 mb-2">Danh mục cha</label>
              <div className="relative">
                <select
                  className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 transition-all duration-300 text-sm font-medium appearance-none"
                  value={formData.parentId}
                  onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                >
                  <option value="">-- Không có danh mục cha --</option>
                  {CategoryTreeOptions.map(option => (
                    <option
                      key={option.id}
                      value={option.id}
                      disabled={formMode === 'edit' && option.id === selectedCategory?.id}
                    >
                      {'\u00A0'.repeat(option.level * 4)}{option.level > 0 ? '|_ ' : ''}{option.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <span className="material-symbols-outlined text-[20px]">expand_more</span>
                </div>
              </div>
            </div>

            <div className="col-span-1 md:col-span-2">
              <label className="block text-[13px] font-bold text-slate-700 mb-2">Trạng thái</label>
              <div className="relative">
                <select
                  className="w-full pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/10 transition-all duration-300 text-sm font-medium appearance-none"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="INACTIVE">Ngừng hoạt động</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  <span className="material-symbols-outlined text-[20px]">expand_more</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Xác nhận xóa danh mục"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/60 hover:bg-surface-container-low transition-all"
              onClick={() => setShowDeleteModal(false)}
            >
              Hủy
            </button>
            <button
              className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-error-brand shadow-lg shadow-error-brand/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              onClick={handleDeleteCategory}
              disabled={deleteCategoryMutation.isPending}
            >
              {deleteCategoryMutation.isPending ? 'Đang xóa...' : 'Xác nhận xóa'}
            </button>
          </div>
        }
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <p className="text-slate-600 mb-1">
                Bạn có chắc chắn muốn xóa danh mục <span className="font-bold text-slate-800">{selectedCategory?.name}</span>?
              </p>
            </div>
          </div>
        </div>
      </Modal>

      {/* Restore Confirmation Modal */}
      <Modal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        title="Xác nhận khôi phục"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/60 hover:bg-surface-container-low transition-all"
              onClick={() => setShowRestoreModal(false)}
            >
              Hủy
            </button>
            <button
              className="px-6 py-2.5 text-sm font-black text-white rounded-xl bg-success-brand shadow-lg shadow-success-brand/20 hover:opacity-90 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              onClick={handleRestoreCategory}
              disabled={restoreCategoryMutation.isPending}
            >
              {restoreCategoryMutation.isPending ? 'Đang khôi phục...' : 'Khôi phục'}
            </button>
          </div>
        }
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <p className="text-slate-600">
                Bạn có muốn khôi phục danh mục <span className="font-bold text-slate-800">{selectedCategory?.name}</span>?
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}







