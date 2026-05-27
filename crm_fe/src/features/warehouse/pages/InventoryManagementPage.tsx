import React, { useState, useEffect } from 'react';
import { warehouseApi } from '../../../services/warehouseApi';
import { storeApi } from '../../../services/storeApi';
import { Inventory } from '../../../types/warehouse';
import { Store } from '../../../types/store';
import { 
  Layers, 
  Store as StoreIcon, 
  Search, 
  History, 
  AlertTriangle, 
  ShieldCheck, 
  Calendar,
  RefreshCw,
  TrendingUp,
  PackageCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '../../../components/common/Pagination';
import InventoryStockCardModal from '../components/InventoryStockCardModal';

export default function InventoryManagementPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [filteredInventories, setFilteredInventories] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [expiryFilter, setExpiryFilter] = useState<string>('');
  const [stockFilter, setStockFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [size] = useState<number>(10);
  const [expiryPage, setExpiryPage] = useState<number>(1);

  // Stock Card (Transaction Details) Modal State
  const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(null);
  const [isTxOpen, setIsTxOpen] = useState<boolean>(false);

  const [debouncedSearchKeyword, setDebouncedSearchKeyword] = useState<string>('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Debounce search keyword input (400ms) to prevent excessive backend querying
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchKeyword(searchKeyword);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchKeyword]);

  // Fetch stocks from backend whenever store or filters change
  useEffect(() => {
    fetchStocks();
  }, [selectedStoreId, debouncedSearchKeyword, expiryFilter, stockFilter]);

  // Reset page to 1 on filter or store change
  useEffect(() => {
    setPage(1);
    setExpiryPage(1);
  }, [searchKeyword, expiryFilter, stockFilter, selectedStoreId]);

  const handleResetFilters = () => {
    setSearchKeyword('');
    setExpiryFilter('');
    setStockFilter('');
    setPage(1);
    setExpiryPage(1);
  };

  const handleSearchSubmit = () => {
    setDebouncedSearchKeyword(searchKeyword);
  };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const storesData = await storeApi.getAllStores();
      setStores(storesData);
      setSelectedStoreId('');
    } catch (err) {
      console.error(err);
      toast.error('Lỗi khi tải thông tin cửa hàng');
    } finally {
      setLoading(false);
    }
  };

  const fetchStocks = async () => {
    try {
      setLoading(true);
      const stockList = await warehouseApi.getAllInventories({
        storeId: selectedStoreId || undefined,
        keyword: debouncedSearchKeyword,
        expiryFilter,
        stockFilter
      });
      setInventories(stockList);
      setFilteredInventories(stockList);
    } catch (err) {
      console.error(err);
      toast.error('Không thể lấy danh sách tồn kho thực tế');
    } finally {
      setLoading(false);
    }
  };

  const getStoreName = (storeId: string, item?: Inventory) => {
    if (item && item.storeName) return item.storeName;
    return stores.find(s => s.id === storeId)?.name || 'Cửa hàng không rõ';
  };

  const handleOpenStockCard = (item: Inventory) => {
    setSelectedInventory(item);
    setIsTxOpen(true);
  };

  // Stock Stats Calculations
  const totalVariantsTracked = inventories.length;
  const totalItemsInStock = inventories.reduce((acc, curr) => acc + curr.onHandQty, 0);
  const totalReserved = inventories.reduce((acc, curr) => acc + curr.reservedQty, 0);

  const getExpiryBadge = (expiryStr: string) => {
    if (expiryStr === '9999-12-31') return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-600 whitespace-nowrap">Vô thời hạn</span>;
    const exp = new Date(expiryStr);
    const now = new Date();
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700 animate-pulse whitespace-nowrap">Đã hết hạn</span>;
    } else if (diffDays <= 30) {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700 whitespace-nowrap">Sắp hết hạn ({diffDays} ngày)</span>;
    }
    return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700 whitespace-nowrap">Bình thường</span>;
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto font-inter bg-slate-50/50 min-h-screen">
      {/* Header Panel */}
      <div className="bg-white rounded-[32px] p-6 border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all duration-300">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-7 h-7 text-blue-600" />
            Báo Cáo Tồn Kho Thực Tế
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Theo dõi chi tiết số lượng sản phẩm đang có mặt tại cửa hàng theo từng lô và hạn sử dụng.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchStocks}
            className="p-2.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl border border-slate-200 shadow-sm bg-white transition-colors cursor-pointer"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-2xl border border-blue-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-blue-700 uppercase tracking-wider block">Số mặt hàng trong kho</span>
            <h3 className="text-3xl font-bold text-slate-800 mt-2">{totalVariantsTracked}</h3>
          </div>
          <div className="p-3.5 bg-white/70 rounded-xl">
            <TrendingUp className="w-6 h-6 text-blue-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-100 p-6 rounded-2xl border border-emerald-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-emerald-700 uppercase tracking-wider block">Tổng sản lượng khả dụng</span>
            <h3 className="text-3xl font-bold text-slate-800 mt-2">{totalItemsInStock} cái</h3>
          </div>
          <div className="p-3.5 bg-white/70 rounded-xl">
            <PackageCheck className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-100 p-6 rounded-2xl border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-purple-700 uppercase tracking-wider block">Số lượng đang giữ chỗ</span>
            <h3 className="text-3xl font-bold text-slate-800 mt-2">{totalReserved} cái</h3>
          </div>
          <div className="p-3.5 bg-white/70 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Cảnh báo lô hàng sắp hết hạn */}
      <div className="bg-white rounded-[32px] border border-red-100 shadow-[0px_20px_50px_rgba(239,68,68,0.02)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base md:text-lg font-bold text-gray-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500 animate-bounce" />
            Cảnh Báo Lô Hàng Sắp Hết Hạn & Đã Hết Hạn (Trong 30 ngày)
          </h2>
          {(() => {
            const nearExpiryCount = inventories.filter(item => {
              if (item.expiryDate === '9999-12-31' || !item.onHandQty || item.onHandQty <= 0) return false;
              const exp = new Date(item.expiryDate);
              const now = new Date();
              exp.setHours(0,0,0,0);
              now.setHours(0,0,0,0);
              const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              return diffDays <= 30;
            }).length;
            return (
              <span className={`px-3 py-1 text-xs font-bold rounded-full border ${
                nearExpiryCount > 0 
                  ? 'bg-red-50 text-red-700 border-red-200 animate-pulse' 
                  : 'bg-green-50 text-green-700 border-green-200'
              }`}>
                Phát hiện: {nearExpiryCount} lô
              </span>
            );
          })()}
        </div>

        {(() => {
          const nearExpiryBatches = inventories.filter(item => {
            if (item.expiryDate === '9999-12-31' || !item.onHandQty || item.onHandQty <= 0) return false;
            const exp = new Date(item.expiryDate);
            const now = new Date();
            exp.setHours(0,0,0,0);
            now.setHours(0,0,0,0);
            const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            return diffDays <= 30;
          });

          const expirySize = 5;
          const expiryTotalElements = nearExpiryBatches.length;
          const expiryTotalPages = Math.max(1, Math.ceil(expiryTotalElements / expirySize));
          const paginatedExpiryData = nearExpiryBatches.slice((expiryPage - 1) * expirySize, expiryPage * expirySize);

          return (
            <div className="space-y-4">
              <div className="overflow-x-auto border border-gray-100 rounded-2xl shadow-inner">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider sticky top-0 z-10">
                      <th className="px-4 py-3">Sản Phẩm</th>
                      <th className="px-4 py-3">Cửa Hàng</th>
                      <th className="px-4 py-3">Mã Lô</th>
                      <th className="px-4 py-3 text-center">Hạn Sử Dụng</th>
                      <th className="px-4 py-3 text-center">Thời Gian Còn Lại</th>
                      <th className="px-4 py-3 text-right">Số Tồn Khả Dụng</th>
                      <th className="px-4 py-3 text-center">Thao Tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {nearExpiryBatches.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-slate-400 font-semibold bg-slate-50/50">
                          🎉 An toàn: Không phát hiện lô hàng nào sắp hết hạn hoặc đã hết hạn trong 30 ngày tới.
                        </td>
                      </tr>
                    ) : (
                      paginatedExpiryData.map((item) => (
                        <tr key={item.id} className="hover:bg-red-50/20 transition-colors">
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {item.variantName}
                            <span className="block text-[10px] font-mono text-slate-400">{item.sku}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100/80 text-slate-700 rounded-lg text-xs font-bold border border-slate-200/50 whitespace-nowrap">
                              {getStoreName(item.storeId, item)}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-600">{item.batchCode}</td>
                          <td className="px-4 py-3 text-center text-slate-500 font-medium">{item.expiryDate}</td>
                          <td className="px-4 py-3 text-center">
                            {(() => {
                              const exp = new Date(item.expiryDate);
                              const now = new Date();
                              exp.setHours(0,0,0,0);
                              now.setHours(0,0,0,0);
                              const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                              if (diffDays <= 0) {
                                return <span className="px-2.5 py-1 text-xs font-extrabold rounded-full bg-red-100 text-red-700">Đã hết hạn ({Math.abs(diffDays)} ngày)</span>;
                              }
                              return <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-800">Còn {diffDays} ngày</span>;
                            })()}
                          </td>
                          <td className="px-4 py-3 text-right font-black text-slate-800">
                            {item.onHandQty} {item.unitName || 'Cái'}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleOpenStockCard(item)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer"
                            >
                              Thẻ kho
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              
              <div className="pt-2">
                <Pagination
                  currentPage={expiryPage}
                  pageSize={expirySize}
                  totalPage={expiryTotalPages}
                  totalElements={expiryTotalElements}
                  handlePagination={(p) => setExpiryPage(p)}
                />
              </div>
            </div>
          );
        })()}
      </div>

      {/* Search & Dynamic Filters Container */}
      <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 space-y-5 transition-all duration-500">
        {/* Row 1: Primary Search Input & Reset Button */}
        <div className="grid grid-cols-1 md:grid-cols-10 gap-4 items-center">
          <div className="md:col-span-7 w-full">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm theo SKU hoặc số lô hàng (batch)..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                className="pl-11 pr-4 py-3.5 w-full bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-semibold placeholder:text-slate-400 shadow-sm text-slate-700"
              />
            </div>
          </div>
          <div className="md:col-span-3 w-full">
            <button
              onClick={handleResetFilters}
              className="px-5 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm w-full cursor-pointer"
              title="Làm mới bộ lọc"
            >
              <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">
                restart_alt
              </span>
              <span>Làm mới bộ lọc</span>
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-100 w-full" />

        {/* Row 2: Location, Expiry, and Stock Level Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Store select */}
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-400 transition-colors duration-300">
              <StoreIcon className="w-5 h-5" />
            </div>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-bold text-slate-700 placeholder:text-slate-400 cursor-pointer"
            >
              <option value="">Cửa hàng (Tất cả)</option>
              {stores.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* Expiry Filter */}
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-400 transition-colors duration-300">
              <Calendar className="w-5 h-5" />
            </div>
            <select
              value={expiryFilter}
              onChange={(e) => setExpiryFilter(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-bold text-slate-700 placeholder:text-slate-400 cursor-pointer"
            >
              <option value="">Hạn sử dụng (Tất cả)</option>
              <option value="NORMAL">Bình thường</option>
              <option value="NEAR_EXPIRY">Sắp hết hạn (≤ 30 ngày)</option>
              <option value="EXPIRED">Đã hết hạn</option>
              <option value="NO_EXPIRY">Vô thời hạn sử dụng</option>
            </select>
          </div>

          {/* Stock Level Filter */}
          <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-slate-400 transition-colors duration-300">
              <Layers className="w-5 h-5" />
            </div>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 text-sm font-bold text-slate-700 placeholder:text-slate-400 cursor-pointer"
            >
              <option value="">Tình trạng kho (Tất cả)</option>
              <option value="IN_STOCK">Còn hàng khả dụng</option>
              <option value="LOW_STOCK">Hàng sắp hết (≤ 10)</option>
              <option value="OUT_OF_STOCK">Hết hàng tồn</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Container Section */}
      <div className="bg-white rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col">
        {loading ? (
            <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
              <span>Đang tải thông tin tồn kho thực tế...</span>
            </div>
          ) : filteredInventories.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              Không tìm thấy lô hàng nào trong kho phù hợp.
            </div>
          ) : (() => {
            const totalElements = filteredInventories.length;
            const totalPages = Math.ceil(totalElements / size);
            const paginatedData = filteredInventories.slice((page - 1) * size, page * size);

            return (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        <th className="px-6 py-4 whitespace-nowrap">Biến Thể Sản Phẩm</th>
                        <th className="px-6 py-4 whitespace-nowrap">Cửa Hàng</th>
                        <th className="px-6 py-4 whitespace-nowrap">SKU</th>
                        <th className="px-6 py-4 whitespace-nowrap">Số Lô Hàng (Batch)</th>
                        <th className="px-6 py-4 whitespace-nowrap">Hạn Sử Dụng</th>
                        <th className="px-6 py-4 whitespace-nowrap">Trạng Thái Lô</th>
                        <th className="px-6 py-4 text-right whitespace-nowrap">Tồn Kho Vật Lý</th>
                        <th className="px-6 py-4 text-right whitespace-nowrap">Đang Giữ Chỗ</th>
                        <th className="px-6 py-4 text-right whitespace-nowrap">Giá Vốn Lô (Bình Quân)</th>
                        <th className="px-6 py-4 text-right whitespace-nowrap">Giá Trị Tồn Lô</th>
                        <th className="px-6 py-4 text-center whitespace-nowrap">Hành Động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                      {paginatedData.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-slate-800">{item.variantName || 'Sản phẩm không rõ'}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100/80 text-slate-700 rounded-lg text-xs font-bold border border-slate-200/50 whitespace-nowrap">
                              <StoreIcon className="w-3.5 h-3.5 text-slate-500" />
                              {getStoreName(item.storeId, item)}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono text-xs text-slate-500">{item.sku || 'N/A'}</td>
                          <td className="px-6 py-4 font-semibold text-slate-600">{item.batchCode}</td>
                          <td className="px-6 py-4 text-slate-500">
                            {item.expiryDate === '9999-12-31' ? 'Vô hạn sử dụng' : item.expiryDate}
                          </td>
                          <td className="px-6 py-4">{getExpiryBadge(item.expiryDate)}</td>
                          <td className="px-6 py-4 text-right font-black text-slate-800">{item.onHandQty} {item.unitName || 'Cái'}</td>
                          <td className="px-6 py-4 text-right font-bold text-slate-500">{item.reservedQty} {item.unitName || 'Cái'}</td>
                          <td className="px-6 py-4 text-right font-bold text-indigo-600">
                            {item.averageCost ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.averageCost) : '0 ₫'}
                          </td>
                          <td className="px-6 py-4 text-right font-black text-emerald-600">
                            {item.estimatedValue ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.estimatedValue) : '0 ₫'}
                          </td>
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            <button
                              onClick={() => handleOpenStockCard(item)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <History className="w-3.5 h-3.5" />
                              <span>Xem Thẻ Kho</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <Pagination
                  currentPage={page}
                  pageSize={size}
                  totalPage={totalPages}
                  totalElements={totalElements}
                  handlePagination={(p) => setPage(p)}
                />
              </>
            );
          })()}
      </div>

      {/* Stock Card (Transaction Details) Modal */}
      <InventoryStockCardModal
        isOpen={isTxOpen}
        onClose={() => setIsTxOpen(false)}
        selectedInventory={selectedInventory}
        getStoreName={getStoreName}
      />
    </div>
  );
}
