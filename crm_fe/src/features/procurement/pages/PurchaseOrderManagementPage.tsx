import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Edit,
  Eye,
  Plus,
  Info,
  Truck,
  ShoppingBag,
  XCircle,
} from 'lucide-react';

import Modal from '../../../components/common/Modal';
import PurchaseOrderDetailModal from '../components/PurchaseOrderDetailModal';
import PurchaseOrderForm from '../components/PurchaseOrderForm';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';

import {
  usePurchaseOrders,
  useCreatePurchaseOrder,
  useUpdatePurchaseOrder,
  useReceivePurchaseOrder,
  useCancelPurchaseOrder,
  useSuppliers,
  usePlacePurchaseOrder
} from '../../../hooks/useProcurement';
import { useAllStores } from '../../../hooks/useStore';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../types/procurement';
import { formatDate } from '../../../utils/format';

export default function PurchaseOrderManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [storeFilter, setStoreFilter] = useState<string>(searchParams.get('storeId') || '');
  const [supplierFilter, setSupplierFilter] = useState<string>(searchParams.get('supplierId') || '');

  // Backend state queries
  const { data: storesList } = useAllStores();
  const { data: suppliersList } = useSuppliers({ size: 1000 });
  const { data: poPage, isLoading, refetch } = usePurchaseOrders({
    page,
    size,
    keyword: appliedSearchTerm || undefined,
    status: statusFilter || undefined,
    storeId: storeFilter || undefined,
    supplierId: supplierFilter || undefined
  });

  const createPoMutation = useCreatePurchaseOrder();
  const updatePoMutation = useUpdatePurchaseOrder();
  const receivePoMutation = useReceivePurchaseOrder();
  const cancelPoMutation = useCancelPurchaseOrder();
  const placePoMutation = usePlacePurchaseOrder();

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isPlaceOpen, setIsPlaceOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedPo, setSelectedPo] = useState<PurchaseOrder | null>(null);

  // Debounced search PO input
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

  const handleSearchSubmit = () => {
    const normalized = searchInput.trim();
    if (normalized !== appliedSearchTerm) {
      setAppliedSearchTerm(normalized);
      setPage(1);
    }
  };

  // Sync parameters to URL
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (statusFilter) params.status = statusFilter;
    if (storeFilter) params.storeId = storeFilter;
    if (supplierFilter) params.supplierId = supplierFilter;
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, statusFilter, storeFilter, supplierFilter, setSearchParams]);

  // Open PO creator
  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedPo(null);
    setIsFormOpen(true);
  };

  // Open edit PO modal
  const handleOpenEdit = (po: PurchaseOrder) => {
    if (po.status !== 'DRAFT') {
      toast.error('Chỉ được chỉnh sửa đơn nhập hàng ở trạng thái Bản nháp!');
      return;
    }
    setFormMode('edit');
    setSelectedPo(po);
    setIsFormOpen(true);
  };

  // Submit PO
  const handleFormSubmit = async (data: any) => {
    try {
      const payload = {
        code: data.code || undefined,
        supplierId: data.supplierId,
        storeId: data.storeId,
        orderDate: data.orderDate,
        expectedDeliveryDate: data.expectedDeliveryDate || undefined,
        paymentTermDays: data.paymentTermDays,
        shippingFee: data.shippingFee,
        discountAmount: data.discountAmount,
        note: data.note || undefined,
        items: data.items.map((it: any) => ({
          variantId: it.variantId,
          orderedQty: it.orderedQty,
          unitCost: it.unitCost,
          discountRate: it.discountRate,
          taxRate: it.taxRate
        }))
      };

      if (formMode === 'create') {
        await createPoMutation.mutateAsync(payload);
        toast.success('Đã lưu bản nháp đơn hàng thành công');
      } else {
        await updatePoMutation.mutateAsync({ id: selectedPo!.id, data: payload });
        toast.success('Đã cập nhật bản nháp đơn hàng thành công');
      }
      setIsFormOpen(false);
      refetch();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Có lỗi xảy ra khi lưu đơn hàng');
    }
  };

  // Confirm goods receipt
  const [receiveQtys, setReceiveQtys] = useState<Record<string, number>>({});
  const handleOpenReceive = (po: PurchaseOrder) => {
    setSelectedPo(po);
    const qtys: Record<string, number> = {};
    po.items.forEach(it => {
      qtys[it.id] = Math.max(0, it.orderedQty - it.receivedQty);
    });
    setReceiveQtys(qtys);
    setIsReceiveOpen(true);
  };

  const handleConfirmReceive = async () => {
    if (!selectedPo) return;
    try {
      const itemsPayload = Object.entries(receiveQtys).map(([itemId, qty]) => ({
        itemId,
        receivedQty: Number(qty)
      })).filter(it => it.receivedQty > 0);

      if (itemsPayload.length === 0) {
        toast.error('Vui lòng nhập số lượng thực nhận lớn hơn 0');
        return;
      }

      await receivePoMutation.mutateAsync({
        id: selectedPo.id,
        data: { items: itemsPayload }
      });
      toast.success('Xác nhận nhập kho hàng hóa thành công');
      setIsReceiveOpen(false);
      refetch();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Lỗi trong quá trình nhập kho');
    }
  };

  // Cancel order
  const handleCancelPo = async () => {
    if (!selectedPo) return;
    try {
      await cancelPoMutation.mutateAsync(selectedPo.id);
      toast.success('Hủy đơn đặt hàng thành công');
      setIsCancelOpen(false);
      refetch();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Lỗi hủy đơn');
    }
  };

  // Place order
  const handlePlacePo = async (id: string) => {
    try {
      await placePoMutation.mutateAsync(id);
      toast.success('Xác nhận đặt hàng thành công');
      setIsPlaceOpen(false);
      refetch();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Có lỗi xảy ra khi xác nhận đặt hàng');
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setStoreFilter('');
    setSupplierFilter('');
    setPage(1);
  };

  // Styles
  const getStatusLabel = (status: PurchaseOrderStatus) => {
    switch (status) {
      case 'DRAFT': return 'Bản nháp';
      case 'ORDERED': return 'Đã đặt hàng';
      case 'PARTIALLY_RECEIVED': return 'Nhập kho một phần';
      case 'COMPLETED': return 'Hoàn tất';
      case 'CANCELLED': return 'Đã hủy';
      case 'RETURNED': return 'Đã trả hàng';
      default: return status;
    }
  };

  const getStatusBadgeColor = (status: PurchaseOrderStatus) => {
    switch (status) {
      case 'DRAFT': return 'bg-amber-50 text-amber-600 border border-amber-200/50';
      case 'ORDERED': return 'bg-sky-50 text-sky-600 border border-sky-200/50';
      case 'PARTIALLY_RECEIVED': return 'bg-indigo-50 text-indigo-600 border border-indigo-200/50';
      case 'COMPLETED': return 'bg-emerald-50 text-emerald-600 border border-emerald-200/50';
      case 'CANCELLED': return 'bg-rose-50 text-rose-500 border border-rose-200/50';
      default: return 'bg-slate-50 text-slate-500 border';
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  return (
    <>
      <div>
        <IamBreadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }]} currentLabel="Purchase Orders" />

        <div className="space-y-6">
          {/* Header Section */}
          <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-[1fr_auto] items-end md:items-center">
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Purchase Order Management</h1>
              <p className="text-xs text-slate-400 font-medium">Quản lý và điều phối các đơn đặt mua hàng hóa từ Nhà cung cấp</p>
            </div>
            <button
              onClick={handleOpenCreate}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white font-bold rounded-2xl text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-blue-500/10 active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tạo đơn nhập hàng mới
            </button>
          </div>

          {/* Filtering controls */}
          <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 space-y-5 transition-all duration-500">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full group relative">
                <SearchInput
                  placeholder="Tìm kiếm mã PO hoặc ghi chú đơn hàng..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                />
              </div>
              <button
                onClick={handleResetFilters}
                className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm"
                title="Làm mới bộ lọc"
              >
                <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">
                  restart_alt
                </span>
                <span>Làm mới bộ lọc</span>
              </button>
            </div>

            <div className="h-px bg-slate-100 w-full" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Store Filter */}
              <select
                className="w-full px-4 py-3 bg-slate-50 border-0 rounded-2xl text-sm font-semibold text-slate-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all"
                value={storeFilter}
                onChange={(e) => { setStoreFilter(e.target.value); setPage(1); }}
              >
                <option value="">Tất cả cửa hàng nhận</option>
                {storesList?.map((st: any) => (
                  <option key={st.id} value={st.id}>{st.name} ({st.code})</option>
                ))}
              </select>

              {/* Supplier Filter */}
              <select
                className="w-full px-4 py-3 bg-slate-50 border-0 rounded-2xl text-sm font-semibold text-slate-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all"
                value={supplierFilter}
                onChange={(e) => { setSupplierFilter(e.target.value); setPage(1); }}
              >
                <option value="">Tất cả nhà cung cấp</option>
                {suppliersList?.content?.map((sup: any) => (
                  <option key={sup.id} value={sup.id}>{sup.name}</option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                className="w-full px-4 py-3 bg-slate-50 border-0 rounded-2xl text-sm font-semibold text-slate-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="DRAFT">Bản nháp (DRAFT)</option>
                <option value="ORDERED">Đã đặt hàng (ORDERED)</option>
                <option value="PARTIALLY_RECEIVED">Nhập một phần (PARTIALLY_RECEIVED)</option>
                <option value="COMPLETED">Hoàn tất (COMPLETED)</option>
                <option value="CANCELLED">Đã hủy (CANCELLED)</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col">
            {isLoading ? (
              <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
              </div>
            ) : !poPage || poPage.content.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-bold text-slate-800">Không tìm thấy đơn đặt hàng nào</p>
                  <p className="text-sm text-slate-400">Thử thay đổi bộ lọc hoặc tạo đơn đặt hàng mới.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/75 border-b border-slate-100">
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">Đơn hàng (PO)</th>
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">Cửa hàng nhận</th>
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">Nhà cung cấp</th>
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">Ký đơn</th>
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">Dự kiến về</th>
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">Giá trị đơn</th>
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 whitespace-nowrap">Trạng thái</th>
                        <th className="px-6 py-4.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 text-right whitespace-nowrap">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {poPage.content.map((po) => (
                        <tr key={po.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                             <div className="font-extrabold text-sm text-slate-800 font-mono tracking-tight">{po.code}</div>
                             <div className="text-[10px] text-slate-400 font-semibold mt-0.5">{po.items.length} mặt hàng</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold text-slate-700">{po.storeName}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{po.storeCode}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold text-slate-700 line-clamp-2">{po.supplierName}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{po.supplierCode}</div>
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-600">
                            {formatDate(po.orderDate)}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {po.expectedDeliveryDate ? formatDate(po.expectedDeliveryDate) : <span className="italic text-slate-300">Không hẹn</span>}
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-bold text-slate-800">{formatCurrency(po.finalAmount)}</div>
                            <div className="text-[10px] text-indigo-500 font-semibold">Thuế/Phí: {formatCurrency(po.taxAmount + po.shippingFee)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${getStatusBadgeColor(po.status)}`}>
                              {getStatusLabel(po.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <ActionMenu
                              data={po}
                              actions={(() => {
                                const list: MenuAction[] = [
                                  {
                                    label: 'Xem chi tiết',
                                    icon: <Eye className="w-4 h-4" />,
                                    onClick: (p) => { setSelectedPo(p); setIsViewOpen(true); },
                                    color: 'default' as const
                                  }
                                ];
                                if (po.status === 'DRAFT') {
                                  list.push(
                                    {
                                      label: 'Đặt hàng (Gửi NCC)',
                                      icon: <Truck className="w-4 h-4" />,
                                      onClick: (p) => { setSelectedPo(p); setIsPlaceOpen(true); },
                                      color: 'success' as const
                                    }
                                  );
                                  list.push(
                                    {
                                      label: 'Chỉnh sửa đơn',
                                      icon: <Edit className="w-4 h-4" />,
                                      onClick: (p) => handleOpenEdit(p),
                                      color: 'info' as const
                                    },
                                    {
                                      label: 'Hủy đơn hàng',
                                      icon: <XCircle className="w-4 h-4" />,
                                      onClick: (p) => { setSelectedPo(p); setIsCancelOpen(true); },
                                      color: 'error' as const
                                    }
                                  );
                                }
                                return list;
                              })()}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t border-slate-100">
                  <Pagination
                    currentPage={page}
                    pageSize={size}
                    totalPage={poPage.totalPages}
                    totalElements={poPage.totalElements}
                    handlePagination={setPage}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* VIEW DETAILS MODAL */}
      <PurchaseOrderDetailModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        purchaseOrder={selectedPo}
        onPlaceOrder={(id) => {
          setIsViewOpen(false);
          setSelectedPo(null);
          handlePlacePo(id);
        }}
      />

      {/* CREATE & EDIT FORM MODAL */}
      <PurchaseOrderForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode={formMode}
        purchaseOrder={selectedPo}
        onSubmit={handleFormSubmit}
        storesList={storesList}
        suppliersList={suppliersList}
      />

      {/* RECEIVE GOODS MODAL */}
      <Modal
        isOpen={isReceiveOpen}
        onClose={() => setIsReceiveOpen(false)}
        title={`Xác nhận nhập kho thực tế - Đơn ${selectedPo?.code}`}
        size="2xl"
      >
        <div className="space-y-4">
          <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-2xl flex gap-3 text-xs text-indigo-950 mb-3 leading-relaxed">
            <Info className="w-5 h-5 flex-shrink-0 text-indigo-600 mt-0.5" />
            <p>
              Vui lòng khai báo số lượng thực tế nhận được tại kho. Hệ thống sẽ tự động cập nhật trạng thái đơn hàng và điều phối danh mục phân phối (Cách 2).
            </p>
          </div>

          <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                <tr>
                  <th className="p-3.5">Mặt hàng</th>
                  <th className="p-3.5 text-center w-24">Đặt mua</th>
                  <th className="p-3.5 text-center w-24">Đã nhận</th>
                  <th className="p-3.5 text-center w-32">Nhận thêm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedPo?.items.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50/20">
                    <td className="p-3.5">
                      <p className="font-bold text-slate-800">{it.variantNameSnapshot}</p>
                      <p className="font-mono text-[9px] text-slate-400 mt-0.5">{it.skuSnapshot}</p>
                    </td>
                    <td className="p-3.5 text-center font-bold text-slate-600">{it.orderedQty}</td>
                    <td className="p-3.5 text-center text-emerald-600 font-bold">{it.receivedQty}</td>
                    <td className="p-3.5">
                      <input
                        type="number"
                        min={0}
                        max={it.orderedQty - it.receivedQty}
                        value={receiveQtys[it.id] || 0}
                        onChange={(e) => setReceiveQtys(prev => ({
                          ...prev,
                          [it.id]: Math.min(it.orderedQty - it.receivedQty, Math.max(0, Number(e.target.value)))
                        }))}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-center font-black text-indigo-600 bg-slate-50 focus:bg-white transition-all"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => setIsReceiveOpen(false)}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={handleConfirmReceive}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
            >
              Xác nhận Nhập kho
            </button>
          </div>
        </div>
      </Modal>

      {/* CANCEL MODAL */}
      <Modal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        title="Xác nhận hủy đơn đặt hàng"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-rose-500">
            <XCircle className="w-8 h-8 flex-shrink-0" />
            <h4 className="font-extrabold text-sm text-slate-800">Bạn có thực sự muốn hủy đơn hàng này không?</h4>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed px-1">
            Đơn hàng <strong>{selectedPo?.code}</strong> sẽ bị đóng hủy vĩnh viễn và không thể khôi phục trạng thái.
          </p>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => setIsCancelOpen(false)}
              className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Đóng
            </button>
            <button
              onClick={handleCancelPo}
              className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
            >
              Hủy Đơn Hàng
            </button>
          </div>
        </div>
      </Modal>

      {/* CONFIRM PLACE ORDER MODAL */}
      <Modal
        isOpen={isPlaceOpen}
        onClose={() => setIsPlaceOpen(false)}
        title="Xác nhận đặt hàng"
        size="sm"
      >
        <div className="space-y-4">
          <div className="text-emerald-600">
            <h4 className="font-extrabold text-sm text-slate-800">Bạn muốn gửi yêu cầu đặt hàng này?</h4>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed px-1">
            Đơn đặt hàng <strong>{selectedPo?.code}</strong> sẽ được chuyển sang trạng thái <strong>Đã đặt hàng (ORDERED)</strong> và gửi thông tin chính thức tới nhà cung cấp <strong>{selectedPo?.supplierName}</strong>.
          </p>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => setIsPlaceOpen(false)}
              className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={() => handlePlacePo(selectedPo!.id)}
              className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
            >
              Đặt Hàng
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
