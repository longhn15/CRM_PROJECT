import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCreateRole } from '../../../hooks/useIAM';

type CreateRoleLocationState = {
  returnTo?: string;
};

export default function CreateRole() {
  const navigate = useNavigate();
  const location = useLocation();
  const createRoleMutation = useCreateRole();
  const routeState = (location.state as CreateRoleLocationState | undefined) ?? {};

  const [roleCode, setRoleCode] = useState('');
  const [roleName, setRoleName] = useState('');
  const [description, setDescription] = useState('');

  const handleCancel = () => {
    navigate(routeState.returnTo ?? '/iam/roles', { replace: true });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const createdRole = await createRoleMutation.mutateAsync({
      code: roleCode.trim(),
      name: roleName.trim(),
      description: description.trim() || undefined,
    });

    navigate(`/iam/roles/${createdRole.id}/permissions`, {
      replace: true,
      state: {
        source: 'create-role',
        returnTo: routeState.returnTo ?? '/iam/roles',
        roleName: createdRole.name,
      },
    });
  };

  return (
    <main className="relative flex-1 flex flex-col items-center justify-center p-8 min-h-screen">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-brand/5 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-48 -left-12 w-64 h-64 bg-primary-container/5 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="w-full max-w-xl z-20 animate-in zoom-in-95 duration-500">
        <nav className="flex items-center gap-2 mb-8 text-[10px] font-black text-on-surface/40 uppercase tracking-[0.2em] font-be-vietnam">
          <span>System</span>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span>Roles & Permissions</span>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-primary-brand">Create New</span>
        </nav>

        <section className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-primary-brand/5 border border-white overflow-hidden">
          <div className="p-10">
            <div className="mb-10">
              <h2 className="text-4xl font-black font-be-vietnam tracking-tighter text-on-surface mb-3 uppercase">Create New Role</h2>
              <p className="text-on-surface/60 text-sm leading-relaxed max-w-md font-inter">
                Define a new architectural permission set. You will configure permissions in the next step.
              </p>
            </div>

            <form className="space-y-10" onSubmit={handleSubmit}>
              <div className="space-y-3">
                <label className="block text-[10px] font-black text-on-surface/40 uppercase tracking-widest font-be-vietnam ml-1" htmlFor="role-code">
                  Role Code <span className="text-error-brand">*</span>
                </label>
                <div className="relative">
                  <input
                    className="w-full h-14 px-5 bg-surface-container-low border-transparent focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/5 rounded-2xl text-on-surface font-bold transition-all ghost-border placeholder:text-on-surface/20 uppercase"
                    id="role-code"
                    placeholder="e.g. STORE_MANAGER"
                    required
                    type="text"
                    value={roleCode}
                    onChange={(event) => setRoleCode(event.target.value.toUpperCase())}
                  />
                  <div className="absolute right-4 top-4 text-on-surface/20">
                    <span className="material-symbols-outlined text-[24px]">badge</span>
                  </div>
                </div>
                <p className="ml-1 text-[11px] font-medium text-on-surface/40">
                  Use uppercase letters, numbers, and underscores.
                </p>
              </div>

              <div className="space-y-3">
                <label className="block text-[10px] font-black text-on-surface/40 uppercase tracking-widest font-be-vietnam ml-1" htmlFor="role-name">
                  Role Name <span className="text-error-brand">*</span>
                </label>
                <div className="relative">
                  <input
                    className="w-full h-14 px-5 bg-surface-container-low border-transparent focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/5 rounded-2xl text-on-surface font-bold transition-all ghost-border placeholder:text-on-surface/20"
                    id="role-name"
                    placeholder="e.g. Senior Project Manager"
                    required
                    type="text"
                    value={roleName}
                    onChange={(event) => setRoleName(event.target.value)}
                  />
                  <div className="absolute right-4 top-4 text-on-surface/20">
                    <span className="material-symbols-outlined text-[24px]">badge</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-[10px] font-black text-on-surface/40 uppercase tracking-widest font-be-vietnam ml-1" htmlFor="description">
                  Description <span className="text-[9px] opacity-60 ml-1 font-bold">(Optional)</span>
                </label>
                <textarea
                  className="w-full p-5 bg-surface-container-low border-transparent focus:border-primary-brand focus:ring-4 focus:ring-primary-brand/5 rounded-2xl text-on-surface font-medium transition-all ghost-border resize-none placeholder:text-on-surface/20 min-h-[120px]"
                  id="description"
                  placeholder="Briefly describe the responsibilities associated with this role..."
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>

              {createRoleMutation.isError ? (
                <p className="text-sm font-medium text-error-brand">
                  Unable to create the role. Please check the inputs and try again.
                </p>
              ) : null}

              <div className="pt-4 flex flex-col gap-4">
                <button
                  className="w-full h-16 bg-primary-brand text-white font-be-vietnam font-black text-lg tracking-tight rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary-brand/20 hover:brightness-110 active:scale-[0.98] transition-all group px-8 disabled:opacity-60"
                  disabled={createRoleMutation.isPending}
                  type="submit"
                >
                  {createRoleMutation.isPending ? 'Creating...' : 'Create & Configure Permissions'}
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
                <button
                  className="w-full h-12 bg-transparent text-on-surface/40 font-bold text-xs uppercase tracking-widest hover:bg-surface-container-low rounded-xl transition-all font-be-vietnam"
                  type="button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </section>

        <div className="mt-10 flex items-center justify-between text-[10px] font-black text-on-surface/20 uppercase tracking-[0.3em] px-4 font-be-vietnam">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span>Secure Architecture Verified</span>
          </div>
          <span>Step 1 of 2</span>
        </div>
      </div>
    </main>
  );
}
