import { motion } from 'motion/react';

export default function PermissionMatrix() {
  const modules = [
    { name: 'ORDER', desc: 'Customer sales orders & history', view: true, create: true, update: true, delete: false },
    { name: 'INVOICE', desc: 'Billing records & PDF exports', view: true, create: true, update: false, delete: false },
    { name: 'REFUND', desc: 'Credit memos & payment returns', view: true, create: false, update: false, delete: false },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <nav className="flex items-center gap-2 text-xs text-on-surface/40 mb-2 font-bold uppercase tracking-widest">
            <span>System</span>
            <span className="material-symbols-outlined text-[10px]">chevron_right</span>
            <span>Roles & Permissions</span>
            <span className="material-symbols-outlined text-[10px]">chevron_right</span>
            <span className="text-primary-brand">Sales Manager</span>
          </nav>
          <h1 className="text-3xl font-black font-be-vietnam tracking-tighter text-on-surface uppercase">Edit Permissions: Sales Manager</h1>
          <p className="text-on-surface/60 mt-1">Ma trận phân quyền (Role Permission Matrix)</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 text-sm font-bold text-on-surface/50 hover:bg-surface-container-low rounded-lg transition-colors font-be-vietnam uppercase tracking-widest">Discard</button>
          <button className="px-5 py-2 bg-primary-brand text-white text-sm font-bold rounded-lg shadow-sm border-t border-white/20 active:scale-95 transition-all font-be-vietnam uppercase tracking-widest">Lưu thay đổi</button>
        </div>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3 rounded-xl shadow-sm ghost-border border-outline-variant/10">
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto px-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-on-surface/40 whitespace-nowrap font-be-vietnam">Select Module</label>
          <div className="relative w-full sm:w-64">
            <select className="w-full appearance-none bg-surface-container-low border border-outline-variant/10 rounded-lg px-4 py-2 text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary-brand/10 transition-all cursor-pointer">
              <option selected>Order Management</option>
              <option>User Management</option>
              <option>Inventory</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface/40 pointer-events-none">expand_more</span>
          </div>
        </div>
        <div className="px-4 flex items-center gap-2 text-[10px] font-black uppercase text-on-surface/40 tracking-widest border-l border-outline-variant/10 h-8 font-be-vietnam">
          <span className="material-symbols-outlined text-[16px]">filter_alt</span>
          Filter Resources
        </div>
      </div>

      <section className="bg-surface-container-low rounded-xl overflow-hidden shadow-sm ghost-border border-outline-variant/10">
        <div className="px-6 py-4 bg-surface-container-high/50 flex items-center justify-between border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary-brand bg-primary-brand/10 p-2 rounded-lg fill">shopping_cart</span>
            <div>
              <h3 className="font-be-vietnam font-bold text-lg tracking-tight leading-none text-on-surface">Order Management</h3>
              <p className="text-[10px] text-on-surface/40 mt-1 font-bold uppercase tracking-widest">Active Module View</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-[10px] font-bold text-on-surface/40 uppercase tracking-widest font-be-vietnam">
            <span className="text-on-surface font-black">Defaults:</span>
            <div className="flex items-center gap-3">
              <button className="hover:text-primary-brand underline decoration-2 underline-offset-4">Read All</button>
              <button className="hover:text-primary-brand underline decoration-2 underline-offset-4">Full Access</button>
              <button className="hover:text-error-brand underline decoration-2 underline-offset-4">Revoke</button>
            </div>
          </div>
        </div>
        
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white border-b border-outline-variant/10">
              <th className="px-6 py-4 w-[40%]">
                <div className="flex items-center gap-3">
                  <input type="checkbox" className="rounded border-outline-variant text-primary-brand w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-on-surface/40 font-be-vietnam">Resource Entity</span>
                </div>
              </th>
              {['View', 'Create', 'Update', 'Delete'].map(action => (
                <th key={action} className="px-4 py-4 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[9px] font-black uppercase text-on-surface/40 tracking-tighter font-be-vietnam">{action}</span>
                    <input type="checkbox" className="rounded border-outline-variant text-primary-brand w-4 h-4" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/10">
            {modules.map((mod) => (
              <tr key={mod.name} className="bg-white hover:bg-primary-brand/[0.01] transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <input type="checkbox" defaultChecked={mod.view} className="rounded border-outline-variant text-primary-brand w-4 h-4" />
                    <div>
                      <div className="font-bold text-sm tracking-tight text-on-surface">{mod.name}</div>
                      <div className="text-[10px] text-on-surface/40 font-medium">{mod.desc}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-center"><input type="checkbox" defaultChecked={mod.view} className="rounded border-outline-variant text-primary-brand w-4 h-4" /></td>
                <td className="px-4 py-4 text-center"><input type="checkbox" defaultChecked={mod.create} className="rounded border-outline-variant text-primary-brand w-4 h-4" /></td>
                <td className="px-4 py-4 text-center"><input type="checkbox" defaultChecked={mod.update} className="rounded border-outline-variant text-primary-brand w-4 h-4" /></td>
                <td className="px-4 py-4 text-center"><input type="checkbox" defaultChecked={mod.delete} className="rounded border-outline-variant text-primary-brand w-4 h-4" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pb-24">
        <div className="bg-white p-6 rounded-xl ghost-border border-outline-variant/10 shadow-sm col-span-2">
          <h4 className="font-be-vietnam font-bold text-lg mb-4 tracking-tight text-on-surface">Active Policy Summary</h4>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'View All Sales', type: 'active' },
              { label: 'Export CSV', type: 'active' },
              { label: 'User Write', type: 'restricted' },
              { label: 'System Settings', type: 'inherited' },
              { label: 'Admin Override', type: 'disabled' },
            ].map(pill => (
              <span key={pill.label} className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-tight ${
                pill.type === 'active' ? 'bg-tertiary-container/10 text-tertiary-container' : 
                pill.type === 'restricted' ? 'bg-secondary-container text-on-secondary-container' :
                pill.type === 'inherited' ? 'bg-surface-container-high text-on-surface/50' : 'bg-error-container/10 text-error-brand'
              }`}>
                {pill.label} ({pill.type})
              </span>
            ))}
          </div>
        </div>
        <div className="bg-primary-brand/[0.03] p-6 rounded-xl ghost-border border-primary-brand/10 flex flex-col justify-center items-center text-center">
          <div className="text-3xl font-black text-primary-brand font-be-vietnam mb-1">14/28</div>
          <div className="text-[10px] font-bold uppercase text-on-surface/40 tracking-widest font-be-vietnam">Active Permissions</div>
          <div className="mt-4 w-full bg-outline-variant/20 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary-brand h-full w-1/2 transition-all duration-1000"></div>
          </div>
        </div>
      </div>

      <footer className="fixed bottom-0 right-0 left-72 bg-white/80 backdrop-blur-xl border-t border-outline-variant/10 z-40 p-5 shadow-[0_-8px_24px_rgba(0,0,0,0.03)] flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-on-surface/40 font-medium font-be-vietnam">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-primary-brand rounded-full animate-pulse"></span>
            <span>7 changes detected in current session</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-6 py-2.5 text-xs font-bold text-on-surface/50 hover:bg-surface-container-low rounded-lg transition-colors font-be-vietnam uppercase tracking-widest">Cancel</button>
          <button className="px-8 py-2.5 bg-primary-brand text-white text-xs font-black rounded-lg shadow-lg shadow-primary-brand/10 border-t border-white/20 active:scale-95 transition-all font-be-vietnam uppercase tracking-widest flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">save</span>
            Lưu thay đổi
          </button>
        </div>
      </footer>
    </div>
  );
}
