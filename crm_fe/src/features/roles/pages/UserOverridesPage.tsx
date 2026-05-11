import { motion } from 'motion/react';

export default function UserOverrides() {
  const overrides = [
    { resource: 'ORDER', action: 'VIEW', sub: 'Sales module resource', inherited: true, override: 'INHERIT' },
    { resource: 'ORDER', action: 'EDIT', sub: 'Sales module resource', inherited: false, override: 'ALLOW' },
    { resource: 'ORDER', action: 'DELETE', sub: 'Sales module resource', inherited: true, override: 'DENY' },
    { resource: 'INVOICE', action: 'PRINT', sub: 'Accounting sub-resource', inherited: true, override: 'INHERIT' },
  ];

  return (
    <div className="p-10 max-w-7xl mx-auto w-full animate-in fade-in duration-500 font-inter">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-lg border-2 border-white ring-4 ring-primary-brand/5">
            <img 
              alt="Nguyễn Văn An" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCuHzdLswl3GT0OlY06VUMy6713DJSdbI4SUDLDzgYD_uMT1uc0dRfiGXWf3pSkc_4wIPpAUNzq5Q-BuRLYOaXOyIuxseROo3-tt56ggRmw54qXZcg3LmvVorx1fulgkGsYmwFd4Y_j9VuhlN480poYst1JGIY6Sq0ugmjjn8h0Kn_raFASDt0IupfLCQ2g1dDYMENPlK7SuYdfBk7RF2C5nbthjUVw5vN6vBVxl32IkiS_MbuZnJbwXrY3sp5JQDfEBvHXFthNPxo" 
            />
          </div>
          <div>
            <h2 className="text-3xl font-black font-be-vietnam text-on-surface tracking-tight uppercase">Nguyễn Văn An</h2>
            <div className="flex items-center gap-2 text-on-surface/40 text-xs font-bold uppercase tracking-widest mt-1">
              <span className="bg-primary-brand/10 text-primary-brand px-2 py-0.5 rounded tracking-tighter">Senior Architect</span>
              <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
              <span>ID: ARCH-99210</span>
            </div>
            
            <div className="mt-4 relative w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/30 text-sm">person_search</span>
              <input 
                className="w-full pl-10 pr-4 py-2 bg-white ghost-border border-outline-variant/10 rounded-lg text-xs font-bold focus:ring-2 focus:ring-primary-brand/10 transition-all font-be-vietnam uppercase tracking-widest" 
                placeholder="Search by User ID..." 
                type="text" 
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 min-w-[240px]">
          <label className="text-[10px] font-black text-on-surface/40 uppercase tracking-widest px-1 font-be-vietnam">Filter by Module</label>
          <div className="relative">
            <select className="w-full appearance-none bg-white border border-outline-variant/10 rounded-lg px-4 py-2.5 text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary-brand/10 transition-all cursor-pointer">
              <option selected>Order Management</option>
              <option>Customer Relations</option>
              <option>Infrastructure</option>
            </select>
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface/30 pointer-events-none">unfold_more</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm ghost-border border-outline-variant/10 overflow-hidden font-inter">
        <div className="p-6 bg-surface-container-low/30 border-b border-outline-variant/10 flex items-center justify-between">
          <div>
            <h3 className="font-be-vietnam font-bold text-lg text-on-surface">Resource Access Control</h3>
            <p className="text-xs text-on-surface/40 font-medium">Manually override inherited role permissions for this specific user account.</p>
          </div>
          <div className="flex gap-2">
            {[
              { label: 'Kế thừa', color: 'bg-on-surface/10' },
              { label: 'Cho phép', color: 'bg-primary-brand' },
              { label: 'Từ chối', color: 'bg-error-brand' },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-base rounded text-[9px] font-black text-on-surface/60 uppercase tracking-widest font-be-vietnam">
                <span className={`w-1.5 h-1.5 rounded-full ${l.color}`}></span>
                {l.label}
              </div>
            ))}
          </div>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-high/20 border-b border-outline-variant/10">
              <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest font-be-vietnam">Resource</th>
              <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest font-be-vietnam">Action</th>
              <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest text-center font-be-vietnam">Role Perm</th>
              <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest text-center w-80 font-be-vietnam">User Override</th>
              <th className="px-6 py-4 text-[10px] font-black text-on-surface/40 uppercase tracking-widest text-right font-be-vietnam">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            {overrides.map((ov, i) => (
              <tr key={ov.resource + ov.action} className={`${ov.override !== 'INHERIT' ? 'bg-primary-brand/[0.01]' : ''} hover:bg-surface-base transition-colors group`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-on-surface/20 bg-surface-base p-1.5 rounded text-lg">
                      {ov.resource === 'ORDER' ? 'shopping_cart' : 'description'}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-on-surface">{ov.resource}</div>
                      <div className="text-[10px] text-on-surface/30 font-medium">{ov.sub}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-0.5 bg-surface-base text-on-surface/50 text-[10px] font-bold rounded uppercase font-be-vietnam">{ov.action}</span>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className={`inline-flex items-center justify-center w-5 h-5 rounded-md border-2 border-outline-variant/20 bg-surface-base ${ov.inherited ? 'text-primary-brand' : 'text-transparent'}`}>
                    <span className="material-symbols-outlined text-[14px] font-black">check</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <div className="inline-flex p-1 bg-surface-container-low rounded-xl ghost-border border-outline-variant/10">
                      {['INHERIT', 'ALLOW', 'DENY'].map((opt) => (
                        <button 
                          key={opt}
                          className={`px-4 py-1 text-[10px] font-bold uppercase rounded-lg transition-all font-be-vietnam tracking-widest ${
                            ov.override === opt 
                              ? opt === 'ALLOW' ? 'bg-primary-brand text-white shadow-sm' : opt === 'DENY' ? 'bg-error-brand text-white shadow-sm' : 'bg-white text-on-surface shadow-sm border border-outline-variant/10'
                              : 'text-on-surface/30 hover:text-on-surface'
                          }`}
                        >
                          {opt === 'INHERIT' ? 'Kế thừa' : opt === 'ALLOW' ? 'Cho phép' : 'Từ chối'}
                        </button>
                      ))}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold rounded uppercase font-be-vietnam tracking-widest ${
                    ov.override === 'INHERIT' ? 'bg-on-surface/5 text-on-surface/40' : 'bg-primary-brand/10 text-primary-brand ring-1 ring-primary-brand/20'
                  }`}>
                    <span className="material-symbols-outlined text-[12px]">{ov.override === 'INHERIT' ? 'link' : 'edit_note'}</span>
                    {ov.override === 'INHERIT' ? 'Kế thừa' : 'Ghi đè'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div className="p-6 bg-surface-container-low/20 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-outline-variant/10">
          <div className="text-[11px] text-on-surface/40 font-bold uppercase tracking-widest flex items-center gap-2 font-be-vietnam">
            <span className="material-symbols-outlined text-sm text-primary-brand">info</span>
            Changes are tracked in the system audit log for security compliance.
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button className="flex-1 md:flex-none px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-on-surface/40 hover:bg-white transition-all font-be-vietnam">Hủy (Cancel)</button>
            <button className="flex-1 md:flex-none px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-primary-brand text-white shadow-lg shadow-primary-brand/20 hover:brightness-110 transition-all font-be-vietnam active:scale-[0.98]">Lưu thay đổi</button>
          </div>
        </div>
      </div>
      
      {/* Audit Logs */}
      <div className="mt-12 pb-12">
        <h4 className="font-be-vietnam font-black text-xs text-on-surface/40 uppercase tracking-widest mb-6">Recent Override Logs</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { tag: 'ACTIVE', time: '2 hours ago', text: 'Enabled <b>ORDER:EDIT</b> for cross-team project collaboration.', author: 'John D.' },
            { tag: 'REVERTED', time: '1 day ago', text: 'Reverted <b>SYSTEM:CONFIG</b> access to default role values.', author: 'John D.' },
            { tag: 'HISTORY', text: 'View Full History' }
          ].map((log, i) => (
            log.tag === 'HISTORY' ? (
              <div key="history" className="bg-surface-container-low/50 border-2 border-dashed border-outline-variant/20 rounded-2xl flex items-center justify-center p-8 text-center cursor-pointer hover:bg-white hover:border-primary-brand/30 transition-all group">
                <div className="flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-on-surface/30 group-hover:text-primary-brand transition-colors">history</span>
                  <span className="text-[10px] font-black text-on-surface/40 group-hover:text-primary-brand uppercase tracking-widest font-be-vietnam">{log.text}</span>
                </div>
              </div>
            ) : (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase tracking-widest font-be-vietnam ${
                    log.tag === 'ACTIVE' ? 'bg-tertiary-container/10 text-tertiary-container' : 'bg-on-surface/5 text-on-surface/40'
                  }`}>{log.tag}</span>
                  <span className="text-[9px] text-on-surface/30 font-bold uppercase tracking-tighter">{log.time}</span>
                </div>
                <p className="text-sm text-on-surface leading-snug font-inter" dangerouslySetInnerHTML={{ __html: log.text }}></p>
                <div className="flex items-center gap-3 mt-2 pt-4 border-t border-outline-variant/5">
                  <div className="w-6 h-6 rounded-full bg-surface-container-low flex items-center justify-center text-[10px] font-black text-primary-brand border border-primary-brand/10">JD</div>
                  <span className="text-[9px] text-on-surface/40 font-black uppercase tracking-widest font-be-vietnam">By Admin: {log.author}</span>
                </div>
              </div>
            )
          ))}
        </div>
      </div>
    </div>
  );
}
