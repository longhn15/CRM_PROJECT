import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useUserSearch, useUserStatistics, useDepartments, useCreateUser, useUpdateUser, useDeleteUser, useRestoreUser, useResendSetupEmail } from '../../../hooks/useUser';
import { useRolesList } from '../../../hooks/useIAM';
import { DepartmentOption, User, CreateUserRequest, UpdateUserRequest, UserListResponse } from '../../../types/user';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';
import ActionMenu, { MenuAction } from '../../../components/common/ActionMenu';
import { Edit, Trash2, RotateCcw, Mail, ShieldCheck, UserCog, Key, Eye } from 'lucide-react';

export default function UserManagementPage() {
  type FormMode = 'create' | 'edit';

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [showDeleted, setShowDeleted] = useState(searchParams.get('deleted') === 'true');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');
  const [roleFilter, setRoleFilter] = useState<string>(searchParams.get('roleId') || '');

  const { data: usersData, isLoading, isFetching } = useUserSearch({
    page,
    size,
    keyword: appliedSearchTerm,
    status: statusFilter || undefined,
    roleId: roleFilter || undefined,
    includeDeleted: showDeleted,
  }) as {
    data?: UserListResponse;
    isLoading: boolean;
    isFetching: boolean;
  };
  const { data: statisticsData } = useUserStatistics();
  const { data: departments } = useDepartments();
  const { data: rolesData } = useRolesList() as { data?: { id: string; name: string }[] };
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();
  const restoreUserMutation = useRestoreUser();
  const resendEmailMutation = useResendSetupEmail();

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [openMenuUserId, setOpenMenuUserId] = useState<string | null>(null);
  const [roleSearch, setRoleSearch] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    phone: '',
    position: '',
    departmentId: '',
    roleIds: [] as string[],
  });

  const users = (usersData?.content ?? []) as User[];
  const totalPages = usersData?.totalPages ?? 0;
  const totalGlobalUsers = statisticsData?.totalUsers ?? 0;
  const activeUserCount = statisticsData?.activeUsers ?? 0;
  const totalFilteredUsers = usersData?.totalElements ?? 0;

  const filteredRoles = rolesData?.filter((role: any) =>
    role.status === 'ACTIVE' &&
    role.name.toLowerCase().includes(roleSearch.toLowerCase())
  ) ?? [];


  const handleSearchSubmit = () => {
    setAppliedSearchTerm(searchInput.trim());
    setPage(1);
  };

  // Debounce search input -> appliedSearchTerm
  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchInput.trim();
      if (normalized !== appliedSearchTerm) {
        setAppliedSearchTerm(normalized);
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Sync to URL (page, search, status)
  useEffect(() => {
    const params: any = {};
    if (page > 1) params.page = String(page);
    if (appliedSearchTerm) params.search = appliedSearchTerm;
    if (statusFilter && !showDeleted) params.status = statusFilter;
    if (roleFilter) params.roleId = roleFilter;
    if (showDeleted) params.deleted = 'true';
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, statusFilter, showDeleted, setSearchParams]);

  const handleOpenCreate = () => {
    setFormMode('create');
    setSelectedUser(null);
    setFormData({
      username: '',
      email: '',
      fullName: '',
      phone: '',
      position: '',
      departmentId: '',
      roleIds: [],
    });
    setRoleSearch('');
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleOpenView = (user: User) => {
    setSelectedUser(user);
    setIsViewModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setFormMode('edit');
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      position: user.position,
      departmentId: user.departmentId,
      roleIds: user.roleIds ?? [],
    });
    setRoleSearch('');
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setFormErrors({});
    setFormMode('create');
    setSelectedUser(null);
  };

  const handleOpenDelete = (user: User) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleOpenRestore = (user: User) => {
    setSelectedUser(user);
    setShowRestoreModal(true);
  };

  const handleOpenUserOverrides = (user: User) => {
    navigate(`/users/${user.id}/overrides`, {
      state: {
        returnTo: '/users',
        userName: user.fullName,
      },
    });
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!openMenuUserId) return;
      const target = e.target as HTMLElement;
      if (!target.closest(`[data-menuid="${openMenuUserId}"]`)) {
        setOpenMenuUserId(null);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [openMenuUserId]);

  const validateForm = (data: typeof formData, mode: FormMode): Record<string, string> => {
    const errors: Record<string, string> = {};
    const username = data.username.trim();
    const email = data.email.trim();
    const fullName = data.fullName.trim();
    const phone = data.phone.trim();

    if (mode === 'create' && !username) errors.username = 'Tên đăng nhập bắt buộc';
    if (!email) errors.email = 'Email bắt buộc';
    if (mode === 'create' && !fullName) errors.fullName = 'Họ tên bắt buộc';
    if (mode === 'create' && !data.departmentId) errors.departmentId = 'Phòng ban bắt buộc';
    if (!data.roleIds || data.roleIds.length === 0) errors.roleId = 'Vai trò bắt buộc';

    // Keep client-side rule in sync with @ValidVNPhone on backend
    if (phone && !/^(0|\+84|84)[35789]\d{8}$/.test(phone)) {
      errors.phone = 'Số điện thoại không đúng định dạng Việt Nam';
    }

    return errors;
  };

  const mapBackendErrorsToForm = (error: any): Record<string, string> => {
    const backendErrors =
      (error?.response?.data?.errors as Record<string, string> | undefined) ||
      (error?.response?.data?.data?.errors as Record<string, string> | undefined);
    if (!backendErrors) return {};

    const mapped: Record<string, string> = {};
    const unknownErrors: string[] = [];
    const knownFormKeys = new Set(['username', 'email', 'fullName', 'phone', 'departmentId', 'roleId']);

    Object.entries(backendErrors).forEach(([key, value]) => {
      if (key === 'roleIds' || key.startsWith('roleIds[') || key.includes('roleIds')) {
        // keep showing role errors under formErrors.roleId for compatibility with the UI
        mapped.roleId = value;
      } else if (knownFormKeys.has(key)) {
        mapped[key] = value;
      } else {
        unknownErrors.push(`${key}: ${value}`);
      }
    });

    if (unknownErrors.length > 0) {
      mapped.general = unknownErrors.join(' | ');
    }

    return mapped;
  };

  const getBackendErrorMessage = (error: any, fallback: string): string => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.data?.message ||
      error?.message ||
      fallback
    );
  };

  const handleCreateUser = async (shouldClose = true) => {
    setFormErrors({});
    const errors = validateForm(formData, 'create');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    const createPayload: CreateUserRequest = {
      username: formData.username.trim(),
      email: formData.email.trim(),
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim() || undefined,
      position: formData.position.trim() || undefined,
      departmentId: formData.departmentId,
      roleIds: formData.roleIds,
    };
    try {
      await createUserMutation.mutateAsync(createPayload);
      if (shouldClose) {
        handleCloseForm();
      } else {
        setFormData({
          username: '',
          email: '',
          fullName: '',
          phone: '',
          position: '',
          departmentId: '',
          roleIds: [],
        });
        setRoleSearch('');
        setFormErrors({});
      }
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Tạo người dùng thất bại') });
      }
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;
    setFormErrors({});
    const errors = validateForm(formData, 'edit');
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const updateData: UpdateUserRequest = {
      email: formData.email.trim(),
      status: selectedUser.status,
      roleIds: formData.roleIds,
    };

    try {
      await updateUserMutation.mutateAsync({
        userId: selectedUser.id,
        data: updateData,
      });
      handleCloseForm();
    } catch (error: any) {
      const backendErrors = mapBackendErrorsToForm(error);
      if (Object.keys(backendErrors).length > 0) {
        setFormErrors(backendErrors);
      } else {
        setFormErrors({ general: getBackendErrorMessage(error, 'Cập nhật người dùng thất bại') });
      }
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    await deleteUserMutation.mutateAsync(selectedUser.id);
    setShowDeleteModal(false);
  };

  const handleRestoreUser = async () => {
    if (!selectedUser) return;
    await restoreUserMutation.mutateAsync(selectedUser.id);
    setShowRestoreModal(false);
  };

  const handleResendEmail = async (user: User) => {
    await resendEmailMutation.mutateAsync(user.id);
  };

  const handleReset = () => {
    setSearchInput('');
    setAppliedSearchTerm('');
    setStatusFilter('');
    setRoleFilter('');
    setShowDeleted(false);
    setPage(1);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Hoạt động';
      case 'PENDING_VERIFICATION': return 'Chờ xác nhận';
      case 'DISABLED': return 'Vô hiệu hóa';
      case 'LOCKED': return 'Tạm khóa';
      case 'DELETED': return 'Đã xóa';
      default: return status;
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-tertiary-container/10 text-tertiary-container';
      case 'PENDING_VERIFICATION':
        return 'bg-secondary-brand/10 text-secondary-brand';
      case 'DISABLED':
        return 'bg-on-surface/5 text-on-surface/40';
      case 'LOCKED':
        return 'bg-error-brand/10 text-error-brand';
      case 'DELETED':
        return 'bg-error-brand/10 text-error-brand';
      default:
        return 'bg-on-surface/5 text-on-surface/40';
    }
  };



  return (
    <>
      <div>
        <IamBreadcrumbs items={[{ label: 'System', to: '/dashboard' }]} currentLabel="User Management" />

        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 mb-8 md:grid-cols-[1fr_auto] items-end md:items-center">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight text-on-surface font-display">Người dùng hệ thống</h1>
              <p className="mt-1 text-sm text-on-surface/60 font-body">Quản lý tài khoản nhân viên, phân công vai trò và quyền hạn.</p>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                onClick={() => {
                  const nextShowDeleted = !showDeleted;
                  setShowDeleted(nextShowDeleted);
                  setStatusFilter('');
                  setPage(1);
                }}
                className={`p-2 rounded-xl border transition-all flex items-center justify-center gap-2 ${showDeleted
                  ? 'bg-error-brand/10 border-error-brand/20 text-error-brand hover:bg-error-brand/20'
                  : 'bg-white border-outline-variant/10 text-on-surface/60 hover:bg-surface-container-low'
                  }`}
                title={showDeleted ? 'Xem danh sách hoạt động' : 'Xem thùng rác'}
              >
                <span className="material-symbols-outlined">delete</span>
                {showDeleted && <span className="text-sm font-bold">Đang xem thùng rác</span>}
              </button>
              <button
                className="flex items-center justify-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95"
                onClick={handleOpenCreate}
                type="button"
              >
                <span className="material-symbols-outlined whitespace-nowrap">add</span>
                Tạo người dùng
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 font-inter">
            <div className="p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary-brand/10 text-primary-brand">
                  <span className="material-symbols-outlined">group</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface/60">Tổng nhân viên</p>
                  <h3 className="text-2xl font-bold text-on-surface">{totalGlobalUsers}</h3>
                </div>
              </div>
            </div>
            <div className="p-6 bg-white border rounded-2xl border-outline-variant/10 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-success-brand/10 text-success-brand">
                  <span className="material-symbols-outlined">person_check</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface/60">Đang hoạt động</p>
                  <h3 className="text-2xl font-bold text-on-surface">{activeUserCount}</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-outline-variant/10 shadow-[0px_20px_50px_rgba(0,0,0,0.04)] mb-8 space-y-5 transition-all duration-500">
            {/* Row 1: Primary Search & Actions */}
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full group relative">
                <SearchInput
                  placeholder="Tìm kiếm nhân viên theo tên, email, số điện thoại..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low/40 border border-transparent rounded-2xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-medium placeholder:text-on-surface/30"
                />
              </div>
              <button
                onClick={handleReset}
                className="w-full md:w-auto px-6 py-3.5 flex items-center justify-center gap-2 rounded-2xl bg-surface-container-low text-on-surface/60 hover:bg-primary-brand/10 hover:text-primary-brand transition-all duration-300 group shadow-sm active:scale-95 font-bold text-sm"
                title="Đặt lại bộ lọc"
              >
                <span className="material-symbols-outlined text-[20px] transition-transform duration-500 group-hover:rotate-180">restart_alt</span>
                <span>Làm mới bộ lọc</span>
              </button>
            </div>

            {/* Divider */}
            <div className="h-px bg-outline-variant/5 w-full" />

            {/* Row 2: Secondary Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Status Filter */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">filter_list</span>
                </div>
                <select
                  className={`w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold appearance-none ${showDeleted ? 'text-on-surface/20 pointer-events-none' : 'text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60'}`}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  value={statusFilter}
                  disabled={showDeleted}
                >
                  <option value="">Tất cả trạng thái</option>
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="PENDING_VERIFICATION">Chờ xác minh</option>
                  <option value="DISABLED">Vô hiệu hóa</option>
                  <option value="LOCKED">Bị khóa</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>

              {/* Role Filter */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center pointer-events-none text-on-surface/30 group-focus-within:text-primary-brand transition-colors duration-300">
                  <span className="material-symbols-outlined text-[20px]">badge</span>
                </div>
                <select
                  className="w-full pl-11 pr-4 py-3 bg-surface-container-low/40 border border-transparent rounded-xl focus:outline-none focus:bg-white focus:border-primary-brand/30 focus:ring-4 focus:ring-primary-brand/5 transition-all duration-300 text-sm font-bold text-on-surface/70 cursor-pointer hover:bg-surface-container-low/60 appearance-none"
                  onChange={(e) => {
                    setRoleFilter(e.target.value);
                    setPage(1);
                  }}
                  value={roleFilter}
                >
                  <option value="">Tất cả vai trò</option>
                  {rolesData?.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col">
            {isFetching && (
              <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
                <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand"></div>
                <span>Đang tải dữ liệu...</span>
              </div>
            )}

            {isLoading && !usersData ? (
              <div className="flex justify-center items-center py-24">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-brand/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary-brand text-[32px]">
                    group
                  </span>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-base font-bold text-on-surface">Không tìm thấy người dùng nào</p>
                  <p className="text-sm text-on-surface/50">
                    Thử thay đổi bộ lọc hoặc tạo tài khoản mới.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto pb-4">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low/50">
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Họ tên</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Email</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Tên đăng nhập</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Vai trò</th>
                        <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Trạng thái</th>
                        <th className="px-4 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-on-surface/40 font-be-vietnam">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10">
                      {users.map((user: User) => (
                        <tr key={user.id} className="transition-colors group hover:bg-primary-brand/[0.02]">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary-brand/10 flex items-center justify-center text-sm font-bold text-primary-brand">
                                {user.fullName.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-sm font-bold text-on-surface whitespace-nowrap">{user.fullName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-on-surface/70">
                            <div className="whitespace-nowrap" title={user.email}>{user.email}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-on-surface/70 whitespace-nowrap">{user.username}</td>
                          <td className="px-6 py-4 text-sm text-on-surface/70">
                            <div className="flex flex-wrap gap-1">
                              {user.roleNames.length > 0 ? (
                                user.roleNames.map((role, idx) => (
                                  <span key={idx} className="whitespace-nowrap px-2 py-0.5 bg-surface-container-low rounded text-[10px] font-medium">
                                    {role}
                                  </span>
                                ))
                              ) : (
                                <span className="text-on-surface/40 italic text-xs">Chưa phân vai trò</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`whitespace-nowrap inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(user.status)}`}>
                              {getStatusLabel(user.status)}
                            </span>
                          </td>
                          <td className="px-10 py-4 text-right">
                            <ActionMenu
                              data={user}
                              actions={(() => {
                                if (user.status === 'DELETED') {
                                  return [
                                    {
                                      label: 'Khôi phục tài khoản',
                                      icon: <RotateCcw className="w-4 h-4" />,
                                      onClick: (u) => handleOpenRestore(u),
                                      color: 'success',
                                      requiredPermission: 'USER:RESTORE',
                                    },
                                  ];
                                }

                                const actions: MenuAction[] = [
                                  {
                                    label: 'Xem chi tiết',
                                    icon: <Eye className="w-4 h-4" />,
                                    onClick: (u) => handleOpenView(u),
                                    color: 'default',
                                    requiredPermission: 'USER:READ',
                                  },
                                  {
                                    label: 'Chỉnh sửa thông tin',
                                    icon: <Edit className="w-4 h-4" />,
                                    onClick: (u) => handleOpenEdit(u),
                                    color: 'info',
                                    requiredPermission: 'USER:UPDATE',
                                  },
                                  {
                                    label: 'Phân quyền nâng cao',
                                    icon: <ShieldCheck className="w-4 h-4" />,
                                    onClick: (u) => navigate(`/iam/users/${u.id}/overrides`),
                                    color: 'default',
                                    requiredPermission: 'USER_PERMISSION:READ',
                                  },
                                ];

                                if (user.status === 'PENDING_VERIFICATION') {
                                  actions.push({
                                    label: 'Gửi lại email kích hoạt',
                                    icon: <Mail className="w-4 h-4" />,
                                    onClick: (u) => handleResendEmail(u),
                                    color: 'warning',
                                    requiredPermission: 'USER:UPDATE',
                                  });
                                }

                                actions.push({
                                  label: 'Xóa tài khoản',
                                  icon: <Trash2 className="w-4 h-4" />,
                                  onClick: (u) => handleOpenDelete(u),
                                  color: 'error',
                                  requiredPermission: 'USER:DELETE',
                                });

                                return actions;
                              })()}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-4 border-t bg-surface-container-low/10 border-outline-variant/10">
                  <Pagination
                    currentPage={page}
                    pageSize={size}
                    totalPage={totalPages}
                    totalElements={totalFilteredUsers}
                    handlePagination={setPage}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Thông tin chi tiết người dùng"
        size="5xl"
        footer={
          <div className="flex justify-end w-full">
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="px-6 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              Đóng
            </button>
          </div>
        }
      >
        <div className="p-8">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
            <div className="p-8 bg-slate-50/50">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Column 1: Basic Info */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <UserCog className="w-5 h-5 text-primary-brand" />
                    <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin cơ bản</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="col-span-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Tên đăng nhập</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedUser?.username || '—'}
                      </div>
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Email</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedUser?.email || '—'}
                      </div>
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Họ tên</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedUser?.fullName || '—'}
                      </div>
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Số điện thoại</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedUser?.phone || '—'}
                      </div>
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Chức vụ</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {selectedUser?.position || '—'}
                      </div>
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Phòng ban</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-700">
                        {departments?.find(d => d.id === selectedUser?.departmentId)?.name || '—'}
                      </div>
                    </div>
                    <div className="col-span-1">
                      <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">Trạng thái</label>
                      <div className="w-full bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center">
                        {selectedUser ? (
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(selectedUser.status)}`}>
                            {getStatusLabel(selectedUser.status)}
                          </span>
                        ) : '—'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 2: Roles */}
                <div className="lg:col-span-5 flex flex-col border border-slate-100 rounded-3xl bg-white overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.02)] h-full">
                  <div className="p-6 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <Key className="w-5 h-5 text-primary-brand" />
                      <h3 className="text-lg font-bold text-slate-800 font-headline">Vai trò đã gán</h3>
                    </div>
                  </div>
                  <div className="p-6 space-y-3 flex-1 overflow-y-auto">
                    {selectedUser && selectedUser.roleNames && selectedUser.roleNames.length > 0 ? (
                      selectedUser.roleNames.map((roleName, index) => (
                        <div key={index} className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                          <div className="w-2 h-2 rounded-full bg-primary-brand"></div>
                          <span className="text-sm font-bold text-slate-800">{roleName}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-wider">
                        Chưa phân vai trò
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Shared Create/Edit Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={formMode === 'create' ? 'Tạo người dùng mới' : 'Chỉnh sửa người dùng'}
        size="5xl"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              className="px-6 py-2.5 text-sm font-bold rounded-xl text-on-surface/50 hover:text-error-brand hover:bg-error-brand/5 transition-all"
              onClick={handleCloseForm}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-8 py-2.5 text-sm font-black text-white rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              disabled={formMode === 'create' ? createUserMutation.isPending : updateUserMutation.isPending}
              onClick={formMode === 'create' ? () => handleCreateUser(true) : handleUpdateUser}
              type="button"
            >
              {formMode === 'create'
                ? (createUserMutation.isPending ? 'Đang tạo...' : 'Tạo người dùng')
                : (updateUserMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật')}
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          {formErrors.general ? (
            <div className="rounded-xl border border-error-brand/20 bg-error-brand/5 px-4 py-3 text-sm text-error-brand flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">error</span>
              <span>{formErrors.general}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Column 1: Basic Info */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <UserCog className="w-5 h-5 text-primary-brand" />
                <h3 className="text-lg font-bold text-slate-800 font-headline">Thông tin cơ bản</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Username */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                    Tên đăng nhập
                  </label>
                  <input
                    className={`w-full bg-slate-50 border ${formErrors.username ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                    type="text"
                    placeholder="Nhập tên đăng nhập..."
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    disabled={formMode === 'edit'}
                  />
                  {formErrors.username && (
                    <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">error</span>
                      {formErrors.username}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                    Email
                  </label>
                  <input
                    className={`w-full bg-slate-50 border ${formErrors.email ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none`}
                    type="email"
                    placeholder="john@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  {formErrors.email && (
                    <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">error</span>
                      {formErrors.email}
                    </p>
                  )}
                </div>

                {/* Full Name */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                    Họ tên
                  </label>
                  <input
                    className={`w-full bg-slate-50 border ${formErrors.fullName ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                    type="text"
                    placeholder="Nguyễn Văn A"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    disabled={formMode === 'edit'}
                  />
                  {formErrors.fullName && (
                    <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">error</span>
                      {formErrors.fullName}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                    Số điện thoại
                  </label>
                  <input
                    className={`w-full bg-slate-50 border ${formErrors.phone ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                    type="tel"
                    placeholder="0901234567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={formMode === 'edit'}
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">error</span>
                      {formErrors.phone}
                    </p>
                  )}
                </div>

                {/* Position */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                    Chức vụ
                  </label>
                  <input
                    className={`w-full bg-slate-50 border border-transparent rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                    type="text"
                    placeholder="e.g. Trưởng phòng Kinh doanh"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    disabled={formMode === 'edit'}
                  />
                </div>

                {/* Department */}
                <div className="col-span-1">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2 ml-1">
                    Phòng ban
                  </label>
                  <div className="relative">
                    <select
                      className={`w-full bg-slate-50 border ${formErrors.departmentId ? 'border-error-brand/50' : 'border-transparent'} rounded-xl px-5 py-3.5 text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100/70`}
                      value={formData.departmentId}
                      onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                      disabled={formMode === 'edit'}
                    >
                      <option value="">Chọn phòng ban</option>
                      {departments?.map((department: DepartmentOption) => (
                        <option key={department.id} value={department.id}>
                          {department.name} ({department.code})
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      expand_more
                    </span>
                  </div>
                  {formErrors.departmentId && (
                    <p className="text-xs text-error-brand mt-1.5 ml-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">error</span>
                      {formErrors.departmentId}
                    </p>
                  )}
                </div>
              </div>

              {formMode === 'edit' ? (
                <div className="flex items-start gap-2.5 p-4 rounded-xl bg-primary-brand/[0.04] border border-primary-brand/10 text-xs text-primary-brand font-medium">
                  <span className="material-symbols-outlined text-sm mt-0.5">info</span>
                  <p className="leading-relaxed">
                    Ở chế độ chỉnh sửa, hệ thống hiện hỗ trợ cập nhật <strong>Email</strong> và <strong>Vai trò</strong>. Các thông tin định danh khác không thể chỉnh sửa.
                  </p>
                </div>
              ) : null}
            </div>

            {/* Column 2: Roles */}
            <div className="lg:col-span-5 flex flex-col border border-slate-100 rounded-3xl bg-white overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <div className="p-6 pb-4">
                <div className="flex items-center gap-3 mb-4">
                  <Key className="w-5 h-5 text-primary-brand" />
                  <h3 className="text-lg font-bold text-slate-800 font-headline">Gán vai trò</h3>
                </div>

                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
                    search
                  </span>
                  <input
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-transparent rounded-xl text-sm focus:ring-2 focus:ring-primary-brand/20 focus:border-primary-brand focus:bg-white transition-all outline-none"
                    placeholder="Tìm kiếm vai trò..."
                    type="text"
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="px-6 pb-6 space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {filteredRoles.length > 0 ? (
                  filteredRoles.map((role: any) => {
                    const isChecked = formData.roleIds.includes(role.id);
                    return (
                      <label
                        key={role.id}
                        className={`flex items-start gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                          isChecked
                            ? 'border-primary-brand bg-primary-brand/[0.03]'
                            : 'border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          className="mt-1 rounded border-slate-300 text-primary-brand focus:ring-primary-brand h-5 w-5 cursor-pointer"
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setFormData((prev) => ({
                              ...prev,
                              roleIds: checked
                                ? [...prev.roleIds, role.id]
                                : prev.roleIds.filter((r) => r !== role.id),
                            }));
                          }}
                        />
                        <div>
                          <div className={`text-sm font-bold transition-colors ${isChecked ? 'text-primary-brand' : 'text-slate-900'}`}>
                            {role.name}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                            {role.description || `Vai trò ${role.name} trong hệ thống CRM.`}
                          </div>
                        </div>
                      </label>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    Không tìm thấy vai trò phù hợp
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-primary-brand font-bold">
                  <span className="material-symbols-outlined text-[16px]">done_all</span>
                  <span>{formData.roleIds.length} vai trò đã chọn</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/iam/roles')}
                  className="font-bold text-primary-brand hover:underline flex items-center gap-1 transition-all"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  Tạo vai trò mới
                </button>
              </div>

              {formErrors.roleId && (
                <div className="px-6 py-2 bg-error-brand/5 border-t border-error-brand/10 text-xs text-error-brand font-bold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-xs">error</span>
                  {formErrors.roleId}
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Xóa người dùng"
        footer={
          <div className="flex items-center justify-end gap-3">
            <button
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low transition-colors"
              onClick={() => setShowDeleteModal(false)}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-6 py-2 text-sm font-bold text-white rounded-lg bg-error-brand shadow-lg shadow-error-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              disabled={deleteUserMutation.isPending}
              onClick={handleDeleteUser}
              type="button"
            >
              {deleteUserMutation.isPending ? 'Đang xóa...' : 'Xóa người dùng'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-on-surface/70 py-2">
          Bạn có chắc muốn xóa người dùng <span className="font-bold text-on-surface">{selectedUser?.fullName}</span>?
          Tài khoản này sẽ được chuyển vào thùng rác.
        </p>
      </Modal>

      {/* Restore Modal */}
      <Modal
        isOpen={showRestoreModal}
        onClose={() => setShowRestoreModal(false)}
        title="Khôi phục người dùng"
        footer={
          <div className="flex items-center justify-end gap-3">
            <button
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low transition-colors"
              onClick={() => setShowRestoreModal(false)}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-6 py-2 text-sm font-bold text-white rounded-lg bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50"
              disabled={restoreUserMutation.isPending}
              onClick={handleRestoreUser}
              type="button"
            >
              {restoreUserMutation.isPending ? 'Đang khôi phục...' : 'Khôi phục tài khoản'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-on-surface/70 py-2">
          Bạn có chắc chắn muốn khôi phục người dùng <span className="font-bold text-on-surface">{selectedUser?.fullName}</span>?
          Tài khoản này sẽ có thể hoạt động lại bình thường.
        </p>
      </Modal>
    </>
  );
}
