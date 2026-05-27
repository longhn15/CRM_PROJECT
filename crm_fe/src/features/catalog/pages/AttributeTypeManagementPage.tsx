import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ConfirmModal from '../../../components/common/ConfirmModal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import {
  useAttributeTypeSearch,
  useDeleteAttributeType,
  useRestoreAttributeType,
} from '../../../hooks/useCatalog';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';
import ActionMenu from '../../../components/common/ActionMenu';
import { Edit, Trash2, Tag, RefreshCcw } from 'lucide-react';
import AttributeTypeForm from '../components/AttributeTypeForm';

interface AttributeType {
  id: string;
  name: string;
  code: string;
  createdAt?: string;
}

interface AttributeTypePageResponse {
  content: AttributeType[];
  totalPages: number;
  totalElements: number;
}

export default function AttributeTypeManagementPage() {
  type FormMode = 'create' | 'edit';

  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');

  const { data: pageData, isLoading, isFetching } = useAttributeTypeSearch({
    page,
    size,
    keyword: appliedSearchTerm || undefined,
    includeDeleted: showDeleted,
  }) as {
    data?: AttributeTypePageResponse;
    isLoading: boolean;
    isFetching: boolean;
  };

  const deleteMutation = useDeleteAttributeType();
  const restoreMutation = useRestoreAttributeType();

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedAttributeType, setSelectedAttributeType] = useState<AttributeType | null>(null);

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
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, showDeleted, setSearchParams]);

  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedAttributeType(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: AttributeType) => {
    setFormMode('edit');
    setSelectedAttributeType(item);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setFormMode('create');
    setSelectedAttributeType(null);
  };

  const handleOpenDelete = (item: AttributeType) => {
    setSelectedAttributeType(item);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (item: AttributeType) => {
    setSelectedAttributeType(item);
    setShowRestoreModal(true);
  };

  const handleDelete = async () => {
    if (!selectedAttributeType) return;
    try {
      await deleteMutation.mutateAsync(selectedAttributeType.id);
      setShowDeleteModal(false);
    } catch (error: any) {
      // handled by mutation hook
    }
  };

  const handleRestore = async () => {
    if (!selectedAttributeType) return;
    try {
      await restoreMutation.mutateAsync(selectedAttributeType.id);
      setShowRestoreModal(false);
    } catch (error: any) {
      // handled by mutation hook
    }
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setShowDeleted(false);
    setPage(1);
  };

  const filteredList = pageData?.content ?? [];
  const totalPages = pageData?.totalPages ?? 0;
  const totalFilteredElements = pageData?.totalElements ?? 0;

  return (
    <>
      <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto font-inter bg-slate-50/50 min-h-screen">
        <IamBreadcrumbs items={[{ label: 'Hệ thống', to: '/dashboard' }]} currentLabel="Quản lý Thuộc tính" />
        <div className="space-y-6">
          <div className="bg-white rounded-[32px] p-6 border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all duration-300">
            <div className="space-y-1">
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Loại thuộc tính sản phẩm {showDeleted && <span className="text-sm font-semibold text-error-brand">(Thùng rác)</span>}
              </h1>
              <p className="text-xs md:text-sm text-slate-500 mt-1">Quản lý danh sách các loại thuộc tính dùng cho biến thể sản phẩm (như Màu sắc, Kích thước, Chất liệu...).</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => {
                  setShowDeleted(!showDeleted);
                  setPage(1);
                }}
                className={`h-12 px-4 rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 ${showDeleted
                  ? 'bg-error-brand/10 border-error-brand/20 text-error-brand hover:bg-error-brand/20'
                  : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                  }`}
                title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
              >
                <span className="material-symbols-outlined text-[20px]">delete</span>
                {showDeleted && <span className="text-sm font-bold whitespace-nowrap">Đang xem thùng rác</span>}
              </button>

              <button
                className="flex items-center justify-center gap-2 px-6 h-12 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 cursor-pointer whitespace-nowrap"
                onClick={handleOpenCreate}
                type="button"
              >
                <span className="material-symbols-outlined whitespace-nowrap">add</span>
                Tạo loại thuộc tính
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 transition-all duration-500">
            <div className="flex flex-col md:flex-row gap-4 items-center w-full">
              <div className="flex-1 w-full group relative">
                <SearchInput
                  placeholder="Tìm kiếm loại thuộc tính theo mã, tên..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                />
              </div>

              <button
                onClick={handleReset}
                className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm cursor-pointer"
                title="Đặt lại bộ lọc"
              >
                <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">restart_alt</span>
                <span>Làm mới bộ lọc</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
            {isFetching && (
              <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
                <span>Đang tải dữ liệu...</span>
              </div>
            )}

            {isLoading && !pageData ? (
              <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
              </div>
            ) : filteredList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                  <Tag className="text-primary-brand" size={32} />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-bold text-on-surface">Không tìm thấy loại thuộc tính nào</p>
                  <p className="text-sm text-on-surface/50">
                    Thử thay đổi bộ lọc hoặc tạo loại thuộc tính mới.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto pb-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low/50">
                        <th className="px-6 py-4 text-[11.5px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Mã thuộc tính</th>
                        <th className="px-6 py-4 text-[11.5px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Tên thuộc tính</th>
                        <th className="px-6 py-4 text-[11.5px] font-bold tracking-widest uppercase text-right text-on-surface/40 font-be-vietnam">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                      {filteredList.map((item) => {
                        // Display cleaner name without deleted prefix in the UI if deleted
                        const cleanCode = item.code.replace(/^__deleted__\d+__/, '');
                        const cleanName = item.name.replace(/^__deleted__\d+__/, '');

                        return (
                          <tr key={item.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                            <td className="px-6 py-4 text-sm font-bold text-on-surface whitespace-nowrap">
                              {cleanCode}
                            </td>
                            <td className="px-6 py-4 text-sm text-on-surface/70 font-medium">
                              {cleanName}
                            </td>
                            <td className="px-6 py-4 text-right">
                              {showDeleted ? (
                                <ActionMenu
                                  data={item}
                                  actions={[
                                    {
                                      label: 'Khôi phục thuộc tính',
                                      icon: <RefreshCcw className="w-4 h-4" />,
                                      onClick: (i) => handleOpenRestore(i),
                                      color: 'info',
                                    }
                                  ]}
                                />
                              ) : (
                                <ActionMenu
                                  data={item}
                                  actions={[
                                    {
                                      label: 'Chỉnh sửa thông tin',
                                      icon: <Edit className="w-4 h-4" />,
                                      onClick: (i) => handleOpenEdit(i),
                                      color: 'info',
                                    },
                                    {
                                      label: 'Xóa loại thuộc tính',
                                      icon: <Trash2 className="w-4 h-4" />,
                                      onClick: (i) => handleOpenDelete(i),
                                      color: 'error',
                                    }
                                  ]}
                                />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t bg-surface-container-lowest/50 border-outline-variant/10">
                  <Pagination
                    currentPage={page}
                    pageSize={size}
                    totalPage={totalPages}
                    totalElements={totalFilteredElements}
                    handlePagination={setPage}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Shared Create/Edit Form Modal */}
      <AttributeTypeForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        formMode={formMode}
        selectedAttributeType={selectedAttributeType}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Xác nhận xóa loại thuộc tính"
        description={`Bạn có chắc chắn muốn xóa loại thuộc tính ${selectedAttributeType?.name}? Thao tác này không thể hoàn tác nếu đang được liên kết với sản phẩm.`}
        confirmLabel={deleteMutation.isPending ? 'Đang xóa...' : 'Xác nhận xóa'}
        variant="danger"
        isLoading={deleteMutation.isPending}
      />

      {/* Restore Confirmation Modal */}
      <ConfirmModal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        onConfirm={handleRestore}
        title="Xác nhận khôi phục"
        description={`Bạn có muốn khôi phục lại loại thuộc tính ${selectedAttributeType?.name?.replace(/^__deleted__\d+__/, '')}?`}
        confirmLabel={restoreMutation.isPending ? 'Đang khôi phục...' : 'Xác nhận khôi phục'}
        variant="success"
        isLoading={restoreMutation.isPending}
      />
    </>
  );
}
