import React from 'react';

type Option = {
  id: string;
  name: string;
};

type ProductFiltersToolbarProps = {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onReset: () => void;
  showDeleted: boolean;
  onToggleDeleted: () => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  brandFilter: string;
  onBrandFilterChange: (value: string) => void;
  categories: Option[];
  brands: Option[];
};

const ProductFiltersToolbar: React.FC<ProductFiltersToolbarProps> = ({
  searchInput,
  onSearchInputChange,
  onReset,
  showDeleted,
  onToggleDeleted,
  statusFilter,
  onStatusFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  brandFilter,
  onBrandFilterChange,
  categories,
  brands,
}) => {
  return (
    <div className="bg-white rounded-[32px] border border-outline-variant/20 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col p-6 space-y-5 transition-all duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 w-full group relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300 text-[20px]">
            search
          </span>
          <input
            className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
            placeholder="Tìm kiếm sản phẩm theo tên, mã hoặc barcode..."
            type="text"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
          />
        </div>
        <button
          onClick={onReset}
          className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm"
          title="Đặt lại bộ lọc"
          type="button"
        >
          <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">
            restart_alt
          </span>
          <span>Làm mới bộ lọc</span>
        </button>
      </div>

      <div className="h-px bg-outline-variant/5 w-full" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
            <span className="material-symbols-outlined text-[20px]">category</span>
          </div>
          <select
            className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            disabled={showDeleted}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </div>
        </div>

        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
            <span className="material-symbols-outlined text-[20px]">loyalty</span>
          </div>
          <select
            className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
            value={brandFilter}
            onChange={(e) => onBrandFilterChange(e.target.value)}
            disabled={showDeleted}
          >
            <option value="">Tất cả thương hiệu</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </div>
        </div>

        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
            <span className="material-symbols-outlined text-[20px]">filter_list</span>
          </div>
          <select
            className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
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

      <div className="flex w-full items-center justify-between rounded-xl bg-surface-container-low/40 px-4 py-3 border border-transparent">
        <div>
          <p className="text-sm font-bold text-on-surface">Kết quả</p>
          <p className="text-xs text-on-surface/50">{showDeleted ? 'Đang xem thùng rác' : 'Đang lọc sản phẩm'}</p>
        </div>
        <button
          type="button"
          className={`px-3 py-1 rounded-full text-xs font-bold ${showDeleted ? 'bg-rose-500/10 text-rose-600' : 'bg-emerald-500/10 text-emerald-600'}`}
          onClick={onToggleDeleted}
        >
          {showDeleted ? 'Thùng rác' : 'Danh sách hoạt động'}
        </button>
      </div>
    </div>
  );
};

export default ProductFiltersToolbar;
