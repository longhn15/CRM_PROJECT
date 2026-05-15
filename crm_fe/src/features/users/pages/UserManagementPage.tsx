import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Modal from '../../../components/common/Modal';
import IamBreadcrumbs from '../../../components/common/IamBreadcrumbs';
import { useUsersList, useUserStatistics, useDepartments, useCreateUser, useUpdateUser, useDeleteUser, useRestoreUser } from '../../../hooks/useUser';
import { useRolesList } from '../../../hooks/useIAM';
import { DepartmentOption, User, CreateUserRequest, UpdateUserRequest, UserListResponse } from '../../../types/user';
import SearchInput from '../../../components/common/SearchInput';
import Pagination from '../../../components/common/Pagination';

export default function UserManagementPage() {
  type FormMode = 'create' | 'edit';

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [size] = useState(7);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || '');

  const { data: usersData, isLoading, isFetching } = useUsersList(page, size, appliedSearchTerm, statusFilter) as {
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

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [openMenuUserId, setOpenMenuUserId] = useState<string | null>(null);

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
  const totalElements = statisticsData?.totalUsers ?? 0;
  const activeUserCount = statisticsData?.activeUsers ?? 0;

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
    if (statusFilter) params.status = statusFilter;
    setSearchParams(params, { replace: true });
  }, [page, appliedSearchTerm, statusFilter, setSearchParams]);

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
    setFormErrors({});
    setIsFormOpen(true);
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
    navigate(`/iam/users/${user.id}/overrides`, {
      state: {
        returnTo: '/iam/users',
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

  const handleCreateUser = async () => {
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
      handleCloseForm();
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
      default:
        return 'bg-on-surface/5 text-on-surface/40';
    }
  };

  if (isLoading && !usersData) {
    return (
      <div className="p-8 lg:px-12 animate-in fade-in duration-500">
        <div className="flex items-center justify-center h-64">
          <div className="text-on-surface/60">Đang tải...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <IamBreadcrumbs currentLabel="User Management" />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-on-surface font-headline">Quản lý người dùng</h1>
            <p className="mt-1 text-sm text-on-surface/60 font-body">Quản lý tài khoản nhân viên, phân công vai trò và quyền hạn.</p>
          </div>

          <button
            className="flex items-center gap-2 px-6 py-3 font-bold text-white transition-all rounded-xl bg-primary-brand shadow-lg shadow-primary-brand/20 hover:opacity-90 active:scale-95"
            onClick={handleOpenCreate}
            type="button"
          >
            <span className="material-symbols-outlined whitespace-nowrap">add</span>
            Tạo người dùng
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 font-inter">
          <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
            <div className="flex items-center justify-between mb-4">
              <span className="p-2 rounded-lg text-primary-brand bg-primary-brand/10">
                <span className="material-symbols-outlined fill">people</span>
              </span>
              <span className="px-2 py-1 text-xs font-bold rounded-full text-tertiary-container bg-tertiary-container/10">ACTIVE</span>
            </div>
            <div className="text-2xl font-black text-on-surface font-headline">{activeUserCount}</div>
            <div className="mt-1 text-xs font-bold tracking-widest uppercase text-on-surface/40">Người dùng đang hoạt động</div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm ghost-border border-outline-variant/10">
            <div className="flex items-center justify-between mb-4">
              <span className="p-2 rounded-lg text-tertiary-container bg-tertiary-container/10">
                <span className="material-symbols-outlined fill">group</span>
              </span>
            </div>
            <div className="text-2xl font-black text-on-surface font-headline">{totalElements}</div>
            <div className="mt-1 text-xs font-bold tracking-widest uppercase text-on-surface/40">Tổng số người dùng</div>
          </div>
        </div>

        <div className="overflow-hidden bg-white shadow-sm rounded-2xl ghost-border border-outline-variant/10 font-inter">
          <div className="flex items-center justify-between gap-4 p-6 border-b bg-surface-container-low/30 border-outline-variant/10">
            <div className="flex items-center gap-4 flex-1">
              <SearchInput
                placeholder="Tìm kiếm người dùng..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
              <button
                className="px-4 py-2 font-bold text-white rounded-lg bg-primary-brand hover:opacity-90"
                onClick={handleSearchSubmit}
                type="button"
              >
                <span className="material-symbols-outlined">search</span>
              </button>
            </div>

            <select
              className="px-3 py-2 border rounded-lg border-outline-variant/10"
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              value={statusFilter}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="PENDING_VERIFICATION">Chờ xác minh</option>
              <option value="DISABLED">Bị vô hiệu hóa</option>
              <option value="LOCKED">Bị khóa</option>
            </select>
          </div>

          {isFetching ? (
            <div className="px-6 py-2 text-xs font-bold tracking-widest uppercase text-on-surface/40 border-b border-outline-variant/10 bg-surface-container-low/20">
              Đang cập nhật danh sách...
            </div>
          ) : null}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/50">
                  <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Họ tên</th>
                  <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Email</th>
                  <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Tên đăng nhập</th>
                  <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Vai trò</th>
                  <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-on-surface/40 font-be-vietnam">Trạng thái</th>
                  <th className="px-6 py-4 text-[11px] font-bold tracking-widest uppercase text-right text-on-surface/40 font-be-vietnam">Hành động</th>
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
                        <span className="text-sm font-bold text-on-surface">{user.fullName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-on-surface/70">{user.email}</td>
                    <td className="px-6 py-4 text-sm text-on-surface/70">{user.username}</td>
                    <td className="px-6 py-4 text-sm text-on-surface/70">
                      {user.roleNames.join(', ') || 'Không có vai trò'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusBadgeColor(user.status)}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="relative" data-menuid={user.id}>
                          <button
                            className="p-1.5 rounded hover:bg-surface-container-low"
                            onClick={() => setOpenMenuUserId((cur) => (cur === user.id ? null : user.id))}
                            type="button"
                            aria-expanded={openMenuUserId === user.id}
                          >
                            <span className="material-symbols-outlined">more_vert</span>
                          </button>

                          {openMenuUserId === user.id ? (
                            <div className="absolute right-0 mt-2 w-44 bg-white rounded shadow-lg ring-1 ring-black/5 z-50">
                              <button
                                className="w-full text-left px-4 py-2 hover:bg-surface-container-low"
                                onClick={() => {
                                  setOpenMenuUserId(null);
                                  handleOpenUserOverrides(user);
                                }}
                                type="button"
                              >
                                User Overrides
                              </button>
                              <button
                                className="w-full text-left px-4 py-2 hover:bg-surface-container-low"
                                onClick={() => {
                                  setOpenMenuUserId(null);
                                  handleOpenEdit(user);
                                }}
                                type="button"
                              >
                                Edit
                              </button>
                              {user.status === 'DELETED' ? (
                                <button
                                  className="w-full text-left px-4 py-2 hover:bg-surface-container-low"
                                  onClick={() => {
                                    setOpenMenuUserId(null);
                                    handleOpenRestore(user);
                                  }}
                                  type="button"
                                >
                                  Restore
                                </button>
                              ) : (
                                <button
                                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-surface-container-low"
                                  onClick={() => {
                                    setOpenMenuUserId(null);
                                    handleOpenDelete(user);
                                  }}
                                  type="button"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between p-4 border-t bg-surface-container-low/10 border-outline-variant/10">
            <span className="text-[11px] font-bold tracking-wide uppercase text-on-surface/40">
              Hiển thị {(page - 1) * size + 1} - {Math.min(page * size, totalElements)} trên tổng số {totalElements}
            </span>
            <Pagination
              currentPage={page}
              pageSize={size}
              totalPage={totalPages}
              totalElements={totalElements}
              handlePagination={setPage}
            />
          </div>
        </div>
      </div>

      {/* Shared Create/Edit Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={formMode === 'create' ? 'Tạo người dùng mới' : 'Chỉnh sửa người dùng'}
        size="lg"
        footer={
          <div className="flex items-center justify-end gap-3">
            <button
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low"
              onClick={handleCloseForm}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-4 py-2 text-sm font-bold text-white rounded-lg bg-primary-brand disabled:opacity-60"
              disabled={formMode === 'create' ? createUserMutation.isPending : updateUserMutation.isPending}
              onClick={formMode === 'create' ? handleCreateUser : handleUpdateUser}
              type="button"
            >
              {formMode === 'create'
                ? (createUserMutation.isPending ? 'Đang tạo...' : 'Tạo')
                : (updateUserMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật')}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {formErrors.general ? (
            <div className="rounded-lg border border-error-brand/20 bg-error-brand/5 px-3 py-2 text-xs text-error-brand">
              {formErrors.general}
            </div>
          ) : null}

          <div>
            <label className="block text-sm font-bold text-on-surface mb-2">Tên đăng nhập</label>
            <input
              className={`w-full px-4 py-2 border border-outline-variant/10 rounded-lg ${formMode === 'edit' ? 'bg-surface-container-low/40 text-on-surface/50' : ''}`}
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              disabled={formMode === 'edit'}
            />
            {formErrors.username && <p className="text-xs text-error-brand mt-1">{formErrors.username}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-on-surface mb-2">Email</label>
            <input
              className="w-full px-4 py-2 border border-outline-variant/10 rounded-lg"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            {formErrors.email && <p className="text-xs text-error-brand mt-1">{formErrors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-on-surface mb-2">Họ tên</label>
            <input
              className={`w-full px-4 py-2 border border-outline-variant/10 rounded-lg ${formMode === 'edit' ? 'bg-surface-container-low/40 text-on-surface/50' : ''}`}
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              disabled={formMode === 'edit'}
            />
            {formErrors.fullName && <p className="text-xs text-error-brand mt-1">{formErrors.fullName}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-on-surface mb-2">Số điện thoại</label>
            <input
              className={`w-full px-4 py-2 border border-outline-variant/10 rounded-lg ${formMode === 'edit' ? 'bg-surface-container-low/40 text-on-surface/50' : ''}`}
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              disabled={formMode === 'edit'}
            />
            {formErrors.phone && <p className="text-xs text-error-brand mt-1">{formErrors.phone}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-on-surface mb-2">Chức vụ</label>
            <input
              className={`w-full px-4 py-2 border border-outline-variant/10 rounded-lg ${formMode === 'edit' ? 'bg-surface-container-low/40 text-on-surface/50' : ''}`}
              type="text"
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              disabled={formMode === 'edit'}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-on-surface mb-2">Phòng ban</label>
            <select
              className={`w-full px-4 py-2 border border-outline-variant/10 rounded-lg ${formMode === 'edit' ? 'bg-surface-container-low/40 text-on-surface/50' : ''}`}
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
            {formErrors.departmentId && <p className="text-xs text-error-brand mt-1">{formErrors.departmentId}</p>}
          </div>

          {formMode === 'edit' ? (
            <p className="text-xs text-on-surface/50">
              Ở chế độ chỉnh sửa, hệ thống hiện hỗ trợ cập nhật Email và Vai trò.
            </p>
          ) : null}

          <div>
            <label className="block text-sm font-bold text-on-surface mb-2">Vai trò</label>
            <div className="grid grid-cols-2 gap-2">
              {rolesData?.map((role: any) => (
                <label key={role.id} className="inline-flex items-center gap-2 px-2 py-1 rounded-lg cursor-pointer hover:bg-surface-container-low">
                  <input
                    type="checkbox"
                    checked={formData.roleIds.includes(role.id)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFormData((prev) => ({
                        ...prev,
                        roleIds: checked ? [...prev.roleIds, role.id] : prev.roleIds.filter((r) => r !== role.id),
                      }));
                    }}
                  />
                  <span className="text-sm">{role.name}</span>
                </label>
              ))}
            </div>
            {formErrors.roleId && <p className="text-xs text-error-brand mt-1">{formErrors.roleId}</p>}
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
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low"
              onClick={() => setShowDeleteModal(false)}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-4 py-2 text-sm font-bold text-white rounded-lg bg-error-brand disabled:opacity-60"
              disabled={deleteUserMutation.isPending}
              onClick={handleDeleteUser}
              type="button"
            >
              {deleteUserMutation.isPending ? 'Đang xóa...' : 'Xóa'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-on-surface/70">
          Bạn có chắc muốn xóa người dùng <span className="font-bold">{selectedUser?.fullName}</span> không?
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
              className="px-4 py-2 text-sm font-bold rounded-lg text-on-surface/60 hover:bg-surface-container-low"
              onClick={() => setShowRestoreModal(false)}
              type="button"
            >
              Hủy
            </button>
            <button
              className="px-4 py-2 text-sm font-bold text-white rounded-lg bg-secondary-brand disabled:opacity-60"
              disabled={restoreUserMutation.isPending}
              onClick={handleRestoreUser}
              type="button"
            >
              {restoreUserMutation.isPending ? 'Đang khôi phục...' : 'Khôi phục'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-on-surface/70">
          Bạn có chắc muốn khôi phục người dùng <span className="font-bold">{selectedUser?.fullName}</span> không?
        </p>
      </Modal>
    </div>
  );
}
