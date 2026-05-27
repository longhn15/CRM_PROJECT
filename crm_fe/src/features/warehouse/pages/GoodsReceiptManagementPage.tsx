import React, { useState, useEffect } from 'react';
import { warehouseApi } from '../../../services/warehouseApi';
import { storeApi } from '../../../services/storeApi';
import { productVariantApi } from '../../../services/catalogApi';
import { procurementApi } from '../../../services/procurementApi';
import { GoodsReceipt, ReceiveItemRequest } from '../../../types/warehouse';
import { Store } from '../../../types/store';
import { PurchaseOrder } from '../../../types/procurement';
import { 
  ClipboardList, 
  Plus, 
  Search, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  RefreshCw,
  Store as StoreIcon
} from 'lucide-react';
import toast from 'react-hot-toast';

import Pagination from '../../../components/common/Pagination';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';
import Modal from '../../../components/common/Modal';
import GoodsReceiptForm from '../components/GoodsReceiptForm';
import GoodsReceiptDetailModal from '../components/GoodsReceiptDetailModal';

export default function GoodsReceiptManagementPage() {
  // Master lists
  const [receipts, setReceipts] = useState<GoodsReceipt[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  
  // State
  const [loading, setLoading] = useState<boolean>(true);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  
  // Paginated search states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [pageSize] = useState<number>(10);
  const [searchStoreId, setSearchStoreId] = useState<string>('');
  const [searchStartDate, setSearchStartDate] = useState<string>('');
  const [searchEndDate, setSearchEndDate] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'DRAFT' | 'COMPLETED' | 'CANCELLED'>('ALL');
  
  // KPI counts
  const [kpiCounts, setKpiCounts] = useState({ total: 0, draft: 0, completed: 0, cancelled: 0 });

  // Modals / Creators
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isViewOpen, setIsViewOpen] = useState<boolean>(false);
  const [selectedReceipt, setSelectedReceipt] = useState<GoodsReceipt | null>(null);

  // Form Pre-fills
  const [formStoreId, setFormStoreId] = useState<string>('');
  const [formPoId, setFormPoId] = useState<string>('');
  const [formNote, setFormNote] = useState<string>('');
  const [formItems, setFormItems] = useState<ReceiveItemRequest[]>([]);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editingReceiptId, setEditingReceiptId] = useState<string>( '');
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    type: 'success' | 'danger';
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'success'
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Debounced WMS Goods Receipt search effect
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchReceipts(1, searchKeyword, searchStoreId, activeTab, searchStartDate, searchEndDate);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchKeyword, searchStoreId, activeTab, searchStartDate, searchEndDate]);

  const fetchReceipts = async (
    page: number = 1,
    keyword: string = '',
    storeId: string = '',
    status: string = 'ALL',
    startDate: string = '',
    endDate: string = ''
  ) => {
    try {
      setLoading(true);
      const params = {
        keyword: keyword || undefined,
        storeId: storeId || undefined,
        status: status === 'ALL' ? undefined : status,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        page: page,
        size: pageSize
      };
      const res = await warehouseApi.searchGoodsReceipts(params);
      setReceipts(res.content || []);
      setTotalPages(res.totalPages || 1);
      setTotalElements(res.totalElements || 0);
      setCurrentPage((res.number || 0) + 1);
    } catch (err) {
      console.error(err);
      toast.error('Lỗi khi tải danh sách phiếu nhập kho');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    fetchReceipts(page, searchKeyword, searchStoreId, activeTab, searchStartDate, searchEndDate);
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [allReceiptsList, storesList, variantsList] = await Promise.all([
        warehouseApi.getAllGoodsReceipts(),
        storeApi.getAllStores(),
        productVariantApi.searchVariants({ size: 1000 })
      ]);

      setStores(storesList);
      setVariants(variantsList?.content || []);

      // Calculate KPI statistics
      setKpiCounts({
        total: allReceiptsList.length,
        draft: allReceiptsList.filter(r => r.status === 'DRAFT').length,
        completed: allReceiptsList.filter(r => r.status === 'COMPLETED').length,
        cancelled: allReceiptsList.filter(r => r.status === 'CANCELLED').length
      });

      if (storesList.length > 0) {
        setFormStoreId(storesList[0].id);
      }
    } catch (err) {
      console.error(err);
      toast.error('Lỗi khởi tạo dữ liệu kho hàng');
    } finally {
      setLoading(false);
    }
  };

  const getStoreName = (id: string) => stores.find(s => s.id === id)?.name || 'Cửa hàng không rõ';
  
  const getVariantName = (id: string) => {
    const found = variants.find(v => v.id === id);
    return found ? `${found.name} (${found.sku})` : 'Sản phẩm không rõ';
  };

  const getVariantUnit = (id: string) => {
    const found = variants.find(v => v.id === id);
    return found ? found.unitName || 'cái' : 'cái';
  };

  const handleFormSubmit = async (payload: {
    purchaseOrderId?: string;
    storeId: string;
    note?: string;
    items: ReceiveItemRequest[];
  }) => {
    try {
      if (isEdit) {
        const updated = await warehouseApi.updateDraft(editingReceiptId, payload);
        toast.success(`Cập nhật bản nháp thành công: ${updated.code}`);
      } else {
        const draft = await warehouseApi.createDraft(payload);
        toast.success(`Đã lập bản nháp thành công: ${draft.code}`);
      }
      setIsCreateOpen(false);
      resetForm();
      fetchInitialData();
      fetchReceipts(currentPage, searchKeyword, searchStoreId, activeTab, searchStartDate, searchEndDate);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || (isEdit ? 'Cập nhật bản nháp thất bại' : 'Tạo phiếu nháp thất bại'));
      throw err;
    }
  };

  const handleCancelReceipt = (receiptId: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hủy phiếu nhập kho',
      message: 'Bạn có chắc chắn muốn hủy phiếu nhập kho này? Hành động này sẽ không thể khôi phục lại trạng thái bản nháp!',
      type: 'danger',
      onConfirm: async () => {
        try {
          setLoading(true);
          const res = await warehouseApi.cancelReceipt(receiptId);
          toast.success(`Đã hủy phiếu nhập kho: ${res.code}`);
          fetchInitialData();
          fetchReceipts(currentPage, searchKeyword, searchStoreId, activeTab, searchStartDate, searchEndDate);
        } catch (err) {
          console.error(err);
          toast.error('Hủy phiếu nhập kho thất bại');
        } finally {
          setLoading(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleConfirmReceipt = (receiptId: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Xác nhận nhập kho thực tế',
      message: 'Hành động này sẽ tăng số lượng tồn kho khả dụng của cửa hàng ngay lập tức và không thể hoàn tác!',
      type: 'success',
      onConfirm: async () => {
        try {
          setLoading(true);
          const res = await warehouseApi.confirmReceipt(receiptId);
          toast.success(`Xác nhận nhập kho hoàn tất: ${res.code}`);
          fetchInitialData();
          fetchReceipts(currentPage, searchKeyword, searchStoreId, activeTab, searchStartDate, searchEndDate);
          if (selectedReceipt && selectedReceipt.id === receiptId) {
            setIsViewOpen(false);
          }
        } catch (err) {
          console.error(err);
          toast.error('Xác nhận nhập kho thất bại');
        } finally {
          setLoading(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleEditReceipt = async (gr: GoodsReceipt) => {
    setIsEdit(true);
    setEditingReceiptId(gr.id);
    setFormStoreId(gr.storeId);
    setFormPoId(gr.purchaseOrderId || '');
    setFormNote(gr.note || '');
    
    if (gr.purchaseOrderId) {
      try {
        const po = await procurementApi.getPurchaseOrderById(gr.purchaseOrderId);
        setSelectedPO(po);
      } catch (e) {
        console.error("Error loading linked PO for edit", e);
      }
    } else {
      setSelectedPO(null);
    }

    setFormItems(gr.items.map(item => ({
      variantId: item.variantId,
      purchaseOrderItemId: item.purchaseOrderItemId || undefined,
      batchCode: item.batchCode,
      expiryDate: item.expiryDate || undefined,
      actualQty: item.actualQty,
      unitCost: item.unitCost
    })));

    setIsCreateOpen(true);
  };

  const resetForm = () => {
    setFormPoId('');
    setSelectedPO(null);
    setFormNote('');
    setFormItems([]);
    setIsEdit(false);
    setEditingReceiptId('');
    if (stores.length > 0) {
      setFormStoreId(stores[0].id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200/50 shadow-sm whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            Bản nháp
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/50 shadow-sm whitespace-nowrap">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            Hoàn tất
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200/50 shadow-sm whitespace-nowrap">
            <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            Đã hủy
          </span>
        );
      default:
        return null;
    }
  };

  const actionsForRow = (receipt: GoodsReceipt): MenuAction[] => {
    const list: MenuAction[] = [
      {
        label: 'Chi tiết',
        icon: <FileText className="w-4 h-4" />,
        onClick: (data: GoodsReceipt) => {
          setSelectedReceipt(data);
          setIsViewOpen(true);
        }
      }
    ];

    if (receipt.status === 'DRAFT') {
      list.push(
        {
          label: 'Chỉnh sửa',
          icon: <Plus className="w-4 h-4 text-blue-600" />,
          onClick: (data: GoodsReceipt) => {
            handleEditReceipt(data);
          }
        },
        {
          label: 'Xác nhận',
          icon: <CheckCircle className="w-4 h-4 text-emerald-600" />,
          color: 'success',
          onClick: (data: GoodsReceipt) => {
            handleConfirmReceipt(data.id);
          }
        },
        {
          label: 'Hủy phiếu',
          icon: <AlertCircle className="w-4 h-4 text-rose-600" />,
          color: 'error',
          onClick: (data: GoodsReceipt) => {
            handleCancelReceipt(data.id);
          }
        }
      );
    }

    return list;
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto font-inter bg-slate-50/50 min-h-screen">
      {/* Header Panel */}
      <div className="bg-white rounded-[32px] p-6 border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all duration-300">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Nhật Ký Nhập Kho (WMS)
              </h1>
              <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                Lập phiếu nhập kho thực tế từ đơn mua hàng PO, quản lý chi tiết mã số lô hàng và thời hạn sử dụng.
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-md hover:shadow-lg hover:shadow-blue-500/10 active:scale-[0.98] transition-all shrink-0 self-start lg:self-auto cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          Tạo Phiếu Nhập Kho
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI: Total */}
        <div className="bg-white p-5 rounded-[24px] border border-outline-variant/10 shadow-[0px_10px_30px_rgba(0,0,0,0.02)] flex items-center justify-between group hover:border-blue-200 hover:shadow-md transition-all duration-300">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Tổng phiếu nhập</span>
            <span className="text-2xl font-bold text-slate-800 block">{kpiCounts.total}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm border border-blue-100/50">
            <ClipboardList className="w-5 h-5" />
          </div>
        </div>

        {/* KPI: Completed */}
        <div className="bg-white p-5 rounded-[24px] border border-outline-variant/10 shadow-[0px_10px_30px_rgba(0,0,0,0.02)] flex items-center justify-between group hover:border-emerald-200 hover:shadow-md transition-all duration-300">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Đã hoàn tất</span>
            <span className="text-2xl font-bold text-slate-800 block">{kpiCounts.completed}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm border border-emerald-100/50">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        {/* KPI: Draft */}
        <div className="bg-white p-5 rounded-[24px] border border-outline-variant/10 shadow-[0px_10px_30px_rgba(0,0,0,0.02)] flex items-center justify-between group hover:border-amber-200 hover:shadow-md transition-all duration-300">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Bản nháp cần duyệt</span>
            <span className="text-2xl font-bold text-slate-800 block">{kpiCounts.draft}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm border border-amber-100/50">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* KPI: Cancelled */}
        <div className="bg-white p-5 rounded-[24px] border border-outline-variant/10 shadow-[0px_10px_30px_rgba(0,0,0,0.02)] flex items-center justify-between group hover:border-rose-200 hover:shadow-md transition-all duration-300">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Đã hủy bỏ</span>
            <span className="text-2xl font-bold text-slate-800 block">{kpiCounts.cancelled}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm border border-rose-100/50">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main List Table Area */}
      <div className="bg-white rounded-[32px] border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
        {/* Advanced Filters Bar */}
        <div className="p-5 border-b border-outline-variant/10 bg-surface-container-low/30 flex flex-col gap-4">
          {/* Row 1: Search & Refresh (Suppliers-inspired UI) */}
          <div className="flex flex-col md:flex-row gap-4 w-full items-center justify-between">
            {/* Search Box */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm theo mã phiếu nhập kho..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="pl-10 pr-4 py-3 w-full bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-medium placeholder:text-slate-400 shadow-sm"
              />
            </div>

            {/* Refresh Button */}
            <button
              onClick={() => {
                setSearchKeyword('');
                setSearchStoreId('');
                setSearchStartDate('');
                setSearchEndDate('');
                setActiveTab('ALL');
              }}
              className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm shrink-0 self-stretch md:self-auto min-w-[160px] cursor-pointer"
              title="Làm mới bộ lọc"
            >
              <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">
                restart_alt
              </span>
              <span>Làm mới bộ lọc</span>
            </button>
          </div>

          {/* Row 2: Secondary Dropdown Filters Grid (3 Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full border-t border-outline-variant/5 pt-3">
            {/* Store Selector */}
            <div className="w-full">
              <select
                value={searchStoreId}
                onChange={(e) => setSearchStoreId(e.target.value)}
                className="px-4 py-3 w-full bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-semibold text-slate-700 cursor-pointer shadow-sm"
              >
                <option value="">Tất cả cửa hàng</option>
                {stores.map(store => (
                  <option key={store.id} value={store.id}>{store.name}</option>
                ))}
              </select>
            </div>

            {/* Date Picker: Từ ngày */}
            <div className="w-full relative">
              <input
                type="date"
                value={searchStartDate}
                onChange={(e) => setSearchStartDate(e.target.value)}
                className="px-4 py-3 w-full bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-semibold text-slate-700 cursor-pointer shadow-sm"
                placeholder="Từ ngày"
                title="Từ ngày giao nhận"
              />
            </div>

            {/* Date Picker: Đến ngày */}
            <div className="w-full relative">
              <input
                type="date"
                value={searchEndDate}
                onChange={(e) => setSearchEndDate(e.target.value)}
                className="px-4 py-3 w-full bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-semibold text-slate-700 cursor-pointer shadow-sm"
                placeholder="Đến ngày"
                title="Đến ngày giao nhận"
              />
            </div>
          </div>

          {/* Row 3: Status Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-xl self-stretch overflow-x-auto scrollbar-none border-t border-outline-variant/5 pt-3 w-full">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`flex-grow flex-1 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap text-center cursor-pointer ${activeTab === 'ALL' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              Tất cả ({kpiCounts.total})
            </button>
            <button
              onClick={() => setActiveTab('DRAFT')}
              className={`flex-grow flex-1 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap text-center cursor-pointer ${activeTab === 'DRAFT' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              Bản nháp ({kpiCounts.draft})
            </button>
            <button
              onClick={() => setActiveTab('COMPLETED')}
              className={`flex-grow flex-1 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap text-center cursor-pointer ${activeTab === 'COMPLETED' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              Hoàn tất ({kpiCounts.completed})
            </button>
            <button
              onClick={() => setActiveTab('CANCELLED')}
              className={`flex-grow flex-1 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap text-center cursor-pointer ${activeTab === 'CANCELLED' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
            >
              Đã hủy ({kpiCounts.cancelled})
            </button>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
              <span className="text-sm font-semibold tracking-wide text-slate-600">Đang tải danh sách giao dịch kho...</span>
            </div>
          ) : receipts.length === 0 ? (
            <div className="p-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <ClipboardList className="w-12 h-12 text-slate-200" />
              <span className="text-sm font-medium">Không tìm thấy phiếu nhập kho phù hợp trong hệ thống.</span>
            </div>
          ) : (
            <>
              <table className="w-full text-left border-collapse min-w-[950px] table-fixed">
                <thead>
                  <tr className="bg-surface-container-low/50 border-b border-outline-variant/10 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">
                    <th className="px-6 py-4 w-[14%] whitespace-nowrap">Mã Phiếu</th>
                    <th className="px-6 py-4 w-[16%] whitespace-nowrap">Cửa Hàng Nhập</th>
                    <th className="px-6 py-4 w-[15%] whitespace-nowrap">Thời Gian Nhập</th>
                    <th className="px-6 py-4 w-[25%] whitespace-nowrap">Nhân Viên Tiếp Nhận</th>
                    <th className="px-6 py-4 w-[12%] whitespace-nowrap">Trạng Thái</th>
                    <th className="px-6 py-4 w-[18%] text-center whitespace-nowrap">Hành Động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10 text-sm">
                  {receipts.map((gr) => (
                    <tr key={gr.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                      {/* Code */}
                      <td className="px-6 py-4">
                        <span className="inline-flex font-mono font-bold text-xs text-primary-brand bg-primary-brand/10 border border-primary-brand/20 px-2.5 py-1 rounded-lg shadow-sm whitespace-nowrap">
                          {gr.code}
                        </span>
                      </td>
                      
                      {/* Store Name */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <StoreIcon className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="font-semibold text-slate-700">{getStoreName(gr.storeId)}</span>
                        </div>
                      </td>

                      {/* Time */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {gr.receivedAt ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="font-semibold text-slate-700">
                              {new Date(gr.receivedAt).toLocaleDateString('vi-VN')}
                            </span>
                            <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                              <Clock className="w-3 h-3" />
                              {new Date(gr.receivedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Chưa nhập kho</span>
                        )}
                      </td>

                      {/* Handler */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                            {gr.receivedBy ? gr.receivedBy.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div className="min-w-0 max-w-[220px]">
                            <p className="text-xs font-mono text-slate-700 whitespace-normal break-all line-clamp-2 leading-relaxed" title={gr.receivedBy}>
                              {gr.receivedBy || 'Hệ thống'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Status badge */}
                      <td className="px-6 py-4">
                        {getStatusBadge(gr.status)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <ActionMenu actions={actionsForRow(gr)} data={gr} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="p-4 border-t bg-surface-container-low/10 border-outline-variant/10">
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalPage={totalPages}
                totalElements={totalElements}
                handlePagination={handlePageChange}
              />
            </div>
          </>
        )}
      </div>
    </div>

      {/* CREATE DRAFT MODAL */}
      <GoodsReceiptForm
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          resetForm();
        }}
        isEdit={isEdit}
        receiptId={editingReceiptId}
        stores={stores}
        getVariantName={getVariantName}
        onSubmit={handleFormSubmit}
        initialStoreId={formStoreId}
        initialPoId={formPoId}
        initialNote={formNote}
        initialItems={formItems}
        initialSelectedPo={selectedPO}
      />

      {/* VIEW DETAILS DIALOG */}
      <GoodsReceiptDetailModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        receipt={selectedReceipt}
        getStoreName={getStoreName}
        getVariantName={getVariantName}
        getVariantUnit={getVariantUnit}
        onConfirmReceipt={handleConfirmReceipt}
      />

      {/* Confirm Modal */}
      <Modal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        title={confirmModal.title}
        size="md"
        footer={
          <div className="flex justify-end gap-3 w-full">
            <button
              onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
              className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={confirmModal.onConfirm}
              className={`px-5 py-2.5 text-sm font-bold text-white rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer ${
                confirmModal.type === 'danger'
                  ? 'bg-rose-600 hover:bg-rose-750'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95'
              }`}
            >
              Đồng ý
            </button>
          </div>
        }
      >
        <div>
          <p className="text-sm font-bold text-slate-800">{confirmModal.message}</p>
          <p className="mt-1 text-xs text-slate-400">Hành động này sẽ thay đổi trạng thái của phiếu nhập kho và không thể hoàn tác.</p>
        </div>
      </Modal>
    </div>
  );
}
