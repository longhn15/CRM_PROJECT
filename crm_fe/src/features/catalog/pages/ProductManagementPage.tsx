import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ConfirmModal from '../../../components/common/ConfirmModal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import {
  useActiveCategories,
  useAllBrands,
  useProductSearch,
  useDeleteProduct,
  useRestoreProduct,
} from '../../../hooks/useCatalog';
import { Product } from '../../../types/catalog';
import Pagination from '../../../components/common/Pagination';
import ActionMenu from '../../../components/common/ActionMenu';
import { Eye, Edit2, Trash2, RotateCcw } from 'lucide-react';
import SearchInput from '../../../components/common/SearchInput';
import ProductDetailModal from '../components/ProductDetailModal';

export default function ProductManagementPage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);

  const deleteProduct = useDeleteProduct();
  const restoreProduct = useRestoreProduct();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [categoryFilter, setCategoryFilter] = useState<string>(searchParams.get('categoryId') || '');
  const [brandFilter, setBrandFilter] = useState<string>(searchParams.get('brandId') || '');
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');

  const { data: productsData, isLoading, isFetching } = useProductSearch({
    page,
    size,
    keyword: appliedSearchTerm,
    status: statusFilter || undefined,
    categoryId: categoryFilter || undefined,
    brandId: brandFilter || undefined,
    includeDeleted: showDeleted,
  });

  const { data: activeCategories } = useActiveCategories() as {
    data?: Array<{ id: string; name: string }>;
  };
  const { data: activeBrands } = useAllBrands() as {
    data?: Array<{ id: string; name: string; status: string }>;
  };

  const brands = activeBrands?.filter((b) => b.status === 'ACTIVE') || [];
  const products = productsData?.content || [];
  const totalPages = productsData?.totalPages || 1;
  const totalElements = productsData?.totalElements || 0;

  // Sync params to URL
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (statusFilter && !showDeleted) params.status = statusFilter;
    if (categoryFilter && !showDeleted) params.categoryId = categoryFilter;
    if (brandFilter && !showDeleted) params.brandId = brandFilter;
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, statusFilter, categoryFilter, brandFilter, showDeleted, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearchTerm(searchInput.trim());
      if (page !== 1) setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleSearchSubmit = () => {
    setAppliedSearchTerm(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setCategoryFilter('');
    setBrandFilter('');
    setShowDeleted(false);
    setPage(1);
  };

  const handleOpenCreate = () => {
    navigate('/products/create');
  };

  const handleOpenEdit = (product: Product) => {
    navigate(`/products/${product.id}/edit`);
  };

  const handleOpenView = (product: Product) => {
    setSelectedProduct(product);
    setIsViewModalOpen(true);
  };

  const handleOpenDelete = (product: Product) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (product: Product) => {
    setSelectedProduct(product);
    setShowRestoreModal(true);
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    try {
      await deleteProduct.mutateAsync(selectedProduct.id);
      setShowDeleteModal(false);
    } catch (error) {
      // Handled by toast inside hooks
    }
  };

  const handleRestoreProduct = async () => {
    if (!selectedProduct) return;
    try {
      await restoreProduct.mutateAsync(selectedProduct.id);
      setShowRestoreModal(false);
    } catch (error) {
      // Handled by toast inside hooks
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'bg-slate-100 text-slate-500 border border-slate-200';
      case 'ACTIVE': return 'bg-success-brand/10 text-success-brand border border-success-brand/20';
      case 'INACTIVE': return 'bg-amber-100 text-amber-600 border border-amber-200';
      case 'DISCONTINUED': return 'bg-error-brand/10 text-error-brand border border-error-brand/20';
      case 'DELETED': return 'bg-red-100 text-red-600 border border-red-200';
      default: return 'bg-slate-100 text-slate-500 border border-slate-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'Nháp';
      case 'ACTIVE': return 'Hoạt động';
      case 'INACTIVE': return 'Ngừng hoạt động';
      case 'DISCONTINUED': return 'Ngừng kinh doanh';
      case 'DELETED': return 'Đã xóa';
      default: return status;
    }
  };

  return (
    <>
      <div className="flex flex-col h-full bg-surface-container-lowest max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <IamBreadcrumbs
          items={[{ label: 'Catalog', to: '/categories' }]}
          currentLabel="Sản phẩm"
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">
              Quản lý sản phẩm
            </h1>
            <p className="text-sm text-on-surface/60 font-body">
              Xem và quản lý tất cả sản phẩm trong hệ thống.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              onClick={() => {
                const nextShowDeleted = !showDeleted;
                setShowDeleted(nextShowDeleted);
                setStatusFilter('');
                setPage(1);
              }}
              className={`p-2 rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer ${showDeleted
                ? 'bg-error-brand/10 border-error-brand/20 text-error-brand hover:bg-error-brand/20'
                : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                }`}
              title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
            >
              <span className="material-symbols-outlined">delete</span>
              {showDeleted && <span className="text-sm font-bold">Đang xem thùng rác</span>}
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined">add</span>
              Tạo sản phẩm
            </button>
          </div>
        </div>

        {/* Search and Filters Toolbar */}
        <div className="bg-white rounded-[32px] border border-outline-variant/20 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col p-6 space-y-5 transition-all duration-500">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 w-full group relative">
              <SearchInput
                className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                placeholder="Tìm kiếm sản phẩm theo tên, mã hoặc barcode..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
              />
            </div>
            <button
              onClick={handleReset}
              className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm cursor-pointer"
              title="Làm mới bộ lọc"
            >
              <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">
                restart_alt
              </span>
              <span>Làm mới bộ lọc</span>
            </button>
          </div>

          <div className="h-px bg-outline-variant/5 w-full" />

          {/* Secondary Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                <span className="material-symbols-outlined text-[20px]">category</span>
              </div>
              <select
                className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                disabled={showDeleted}
              >
                <option value="">Tất cả danh mục</option>
                {(activeCategories ?? []).map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            </div>

            {/* Brand Filter */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                <span className="material-symbols-outlined text-[20px]">loyalty</span>
              </div>
              <select
                className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                value={brandFilter}
                onChange={(e) => {
                  setBrandFilter(e.target.value);
                  setPage(1);
                }}
                disabled={showDeleted}
              >
                <option value="">Tất cả thương hiệu</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            </div>

            {/* Status Filter */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                <span className="material-symbols-outlined text-[20px]">filter_list</span>
              </div>
              <select
                className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                disabled={showDeleted}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="DRAFT">Nháp</option>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Ngừng hoạt động</option>
                <option value="DISCONTINUED">Ngừng kinh doanh</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            </div>
          </div>
        </div>

        {/* Table/Listing Card */}
        <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
          {isFetching && (
            <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
              <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
              <span>Đang tải dữ liệu...</span>
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center items-center py-24">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary-brand text-[32px]">
                  inventory_2
                </span>
              </div>
              <div className="text-center space-y-1">
                <p className="text-base font-bold text-on-surface">Không tìm thấy sản phẩm nào</p>
                <p className="text-sm text-on-surface/50">
                  Thử thay đổi bộ lọc hoặc tạo sản phẩm mới.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto pb-4">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Ảnh
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Mã SP
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Tên sản phẩm
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Phân loại
                      </th>

                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-slate-500">
                        Trạng thái
                      </th>
                      <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-slate-500">
                        Hành động
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((product: Product) => {
                      const coverImage = product.media && product.media.length > 0 ? product.media[0].url : null;
                      return (
                        <tr
                          key={product.id}
                          className="transition-colors hover:bg-primary-brand/[0.02]"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            {coverImage ? (
                              <img
                                src={coverImage}
                                alt={product.name}
                                className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                                <span className="material-symbols-outlined text-[20px]">
                                  image
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-700 whitespace-nowrap">
                            {product.code}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-800">
                                {product.name}
                              </span>
                              <span className="text-xs text-slate-500 line-clamp-1 max-w-sm">
                                {product.description || '—'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm whitespace-nowrap">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-700">
                                {product.category?.name || '—'}
                              </span>
                              <span className="text-xs text-slate-500">
                                {product.brand?.name ? `Hiệu: ${product.brand.name}` : ''}
                                {product.unit?.name ? ` | Đơn vị: ${product.unit.name}` : ''}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(
                                product.status
                              )}`}
                            >
                              {getStatusLabel(product.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            <ActionMenu
                              data={product}
                              actions={(() => {
                                if (product.status === 'DELETED' || !!product.deletedAt) {
                                  return [
                                    {
                                      label: 'Khôi phục sản phẩm',
                                      icon: <RotateCcw className="w-4 h-4" />,
                                      onClick: () => handleOpenRestore(product),
                                      color: 'success',
                                    },
                                  ];
                                }
                                return [
                                  {
                                    label: 'Xem chi tiết',
                                    icon: <Eye className="w-4 h-4" />,
                                    onClick: () => handleOpenView(product),
                                    color: 'default',
                                  },
                                  {
                                    label: 'Chỉnh sửa sản phẩm',
                                    icon: <Edit2 className="w-4 h-4" />,
                                    onClick: () => handleOpenEdit(product),
                                    color: 'info',
                                  },
                                  {
                                    label: 'Xóa sản phẩm',
                                    icon: <Trash2 className="w-4 h-4" />,
                                    onClick: () => handleOpenDelete(product),
                                    color: 'error',
                                  },
                                ];
                              })()}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalElements > 0 && (
                <div className="p-4 border-t border-outline-variant/10 bg-surface-container-lowest/50">
                  <Pagination
                    currentPage={page}
                    pageSize={size}
                    totalPage={totalPages}
                    totalElements={totalElements}
                    handlePagination={setPage}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ProductDetailModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        product={selectedProduct}
        getStatusLabel={getStatusLabel}
        getStatusBadgeColor={getStatusBadgeColor}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteProduct}
        title="Xác nhận xóa sản phẩm"
        description={`Bạn có chắc chắn muốn xóa sản phẩm ${selectedProduct?.name}?`}
        confirmLabel={deleteProduct.isPending ? 'Đang xóa...' : 'Xác nhận xóa'}
        variant="danger"
        isLoading={deleteProduct.isPending}
      />

      {/* Restore Confirmation Modal */}
      <ConfirmModal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        onConfirm={handleRestoreProduct}
        title="Xác nhận khôi phục"
        description={`Bạn có muốn khôi phục sản phẩm ${selectedProduct?.name}?`}
        confirmLabel={restoreProduct.isPending ? 'Đang khôi phục...' : 'Khôi phục'}
        variant="success"
        isLoading={restoreProduct.isPending}
      />
    </>
  );
}
