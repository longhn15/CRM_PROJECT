import { motion } from 'motion/react';

export default function RoleManagement() {
  const roles = [
    { name: 'Admin', color: 'bg-primary-brand', desc: 'Toàn quyền quản trị hệ thống, cấu hình bảo mật và quản lý người dùng cấp cao.' },
    { name: 'Sales Manager', color: 'bg-tertiary-container', desc: 'Quản lý dữ liệu bán hàng, phê duyệt báo giá và xem báo cáo doanh thu khu vực.' },
    { name: 'Warehouse Staff', color: 'bg-secondary', desc: 'Cập nhật tồn kho, xử lý đơn hàng và in vận đơn. Không có quyền xem giá vốn.' },
    { name: 'Sales Associate', color: 'bg-tertiary-container/60', desc: 'Nhập liệu khách hàng mới, tạo đơn hàng nháp. Truy cập giới hạn danh mục sản phẩm.' },
    { name: 'Finance Staff', color: 'bg-amber-500', desc: 'Xem báo cáo tài chính, quản lý công nợ và hóa đơn khách hàng.' },
  ];

  return (
    <div className="p-8 lg:px-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <nav className="flex items-center gap-2 text-xs text-on-surface/50 font-medium mb-4 uppercase tracking-wider">
            <a href="#" className="hover:text-primary-brand transition-colors">Hệ thống</a>
            <span className="material-symbols-outlined text-[10px]">chevron_right</span>
            <span className="text-on-surface">Vai trò & Quyền hạn</span>
          </nav>
          <h1 className="text-3xl font-black text-on-surface tracking-tight font-headline">Quản lý vai trò</h1>
          <p className="text-on-surface/60 text-sm mt-1 font-body">Quản lý các cấp độ truy cập và phân quyền người dùng trong hệ thống.</p>
        </div>
        <button className="flex items-center gap-2 bg-primary-brand text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-brand/20 hover:opacity-90 transition-all active:scale-95">
          <span className="material-symbols-outlined whitespace-nowrap">add</span>
          Create Role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 font-inter">
        <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-primary-brand/10 rounded-lg text-primary-brand">
              <span className="material-symbols-outlined fill">admin_panel_settings</span>
            </span>
            <span className="text-xs font-bold text-tertiary-container px-2 py-1 bg-tertiary-container/10 rounded-full">+12%</span>
          </div>
          <div className="text-2xl font-black font-headline text-on-surface">08</div>
          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">Tổng số vai trò</div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-tertiary-container/10 rounded-lg text-tertiary-container">
              <span className="material-symbols-outlined fill">group</span>
            </span>
          </div>
          <div className="text-2xl font-black font-headline text-on-surface">156</div>
          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">Người dùng đã gán</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <span className="p-2 bg-error-brand/10 rounded-lg text-error-brand">
              <span className="material-symbols-outlined fill">security</span>
            </span>
          </div>
          <div className="text-2xl font-black font-headline text-on-surface">02</div>
          <div className="text-xs font-bold text-on-surface/40 uppercase tracking-widest mt-1">Vai trò chưa cấu hình</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden ghost-border border-outline-variant/10 font-inter">
        <div className="p-6 flex items-center justify-between bg-surface-container-low/30 border-b border-outline-variant/10">
          <div className="flex items-center gap-4">
            <span className="font-bold text-on-surface font-be-vietnam">Danh sách vai trò</span>
            <span className="text-[10px] bg-primary-brand/10 px-2 py-0.5 rounded text-primary-brand uppercase tracking-widest font-bold">8 ACTIVE</span>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-surface-container-low rounded-lg transition-colors text-on-surface/40 hover:text-primary-brand">
              <span className="material-symbols-outlined text-[20px]">filter_list</span>
            </button>
            <button className="p-2 hover:bg-surface-container-low rounded-lg transition-colors text-on-surface/40 hover:text-primary-brand">
              <span className="material-symbols-outlined text-[20px]">download</span>
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low/50">
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-on-surface/40 font-be-vietnam">Tên vai trò</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-on-surface/40 font-be-vietnam">Mô tả</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-on-surface/40 text-right font-be-vietnam">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10">
              {roles.map((role) => (
                <tr key={role.name} className="hover:bg-primary-brand/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${role.color}`}></div>
                      <span className="font-bold text-on-surface text-sm">{role.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-on-surface/60 max-w-md truncate">{role.desc}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="flex items-center gap-1 text-primary-brand text-[11px] font-bold px-3 py-1.5 rounded-lg hover:bg-primary-brand/5 transition-all uppercase tracking-wider">
                        <span className="material-symbols-outlined text-[18px]">verified_user</span>
                        Edit Permissions
                      </button>
                      <button className="p-1.5 text-on-surface/30 hover:text-error-brand transition-colors">
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 bg-surface-container-low/10 flex items-center justify-between border-t border-outline-variant/10">
          <span className="text-[11px] text-on-surface/40 font-bold uppercase tracking-wide">Hiển thị 1-5 trên tổng số 8 vai trò</span>
          <div className="flex gap-1">
            <button className="p-1.5 rounded hover:bg-surface-container-low transition-colors opacity-50 cursor-not-allowed text-on-surface/40">
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button className="w-8 h-8 flex items-center justify-center bg-primary-brand text-white rounded-md font-bold text-xs shadow-sm">1</button>
            <button className="w-8 h-8 flex items-center justify-center hover:bg-surface-container-low rounded-md font-bold text-xs text-on-surface/60 transition-colors">2</button>
            <button className="p-1.5 rounded hover:bg-surface-container-low transition-colors text-on-surface/60">
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-surface-container-high/20 p-5 rounded-2xl flex items-start gap-4 border border-outline-variant/10 shadow-sm">
        <span className="material-symbols-outlined text-primary-brand text-[24px]">lightbulb</span>
        <div>
          <p className="text-sm font-bold text-on-surface mb-1 font-be-vietnam">Mẹo: Cấu hình phân quyền</p>
          <p className="text-xs text-on-surface/60 leading-relaxed font-inter">Bạn có thể sao chép các quyền từ một vai trò hiện có khi tạo vai trò mới để tiết kiệm thời gian. Nhấp vào "Edit Permissions" để tùy chỉnh sâu hơn từng module chức năng.</p>
        </div>
      </div>
    </div>
  );
}
