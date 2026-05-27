import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Users,
  Calendar,
  UserPlus,
  Edit2,
  Trash2,
  UserCheck,
  Briefcase,
  Clock,
  Phone,
  AlertCircle,
  CalendarRange,
  MapPin,
  Store,
  RefreshCw,
  Search
} from 'lucide-react';

import {
  useStoreDetail,
  useAssignmentSearch,
  useCreateAssignment,
  useUpdateAssignment,
  useDeleteAssignment
} from '../../../hooks/useStore';
import { useStaffSearch } from '../../../hooks/useStaff';
import { StoreAssignment, AssignmentStatus } from '../../../types/store';
import { formatDate } from '../../../utils/format';
import Pagination from '../../../components/common/Pagination';
import ConfirmModal from '../../../components/common/ConfirmModal';

// Zod schema for validating the assignment form
const assignmentSchema = z.object({
  staffId: z.string().min(1, 'Vui lòng chọn nhân viên'),
  joinedAt: z.string().optional().or(z.literal('')),
  leftAt: z.string().optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE', 'MOVED'] as const, {
    message: 'Vui lòng chọn trạng thái',
  }),
}).refine(
  (data) => {
    if (!data.joinedAt || !data.leftAt) return true;
    const joined = new Date(data.joinedAt);
    const left = new Date(data.leftAt);
    return left >= joined;
  },
  {
    message: 'Ngày kết thúc phải bằng hoặc sau ngày bắt đầu',
    path: ['leftAt'],
  }
);

type FormValues = z.infer<typeof assignmentSchema>;

export default function StoreStaffPage() {
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();

  // State for active edit mode
  const [editingAssignment, setEditingAssignment] = useState<StoreAssignment | null>(null);
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [assignmentToDelete, setAssignmentToDelete] = useState<string | null>(null);

  // Fetch Store Details
  const { data: store, isLoading: isStoreLoading } = useStoreDetail(storeId || null);

  // Search and Pagination states for assignments list
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Fetch Assignments for this store
  const {
    data: assignmentsData,
    isLoading: isAssignmentsLoading,
    isFetching: isAssignmentsFetching
  } = useAssignmentSearch({
    storeId: storeId || undefined,
    keyword: searchKeyword || undefined,
    status: statusFilter ? (statusFilter as any) : undefined,
    page: currentPage,
    size: pageSize,
  });

  const assignments = assignmentsData?.content ?? [];
  const totalElements = assignmentsData?.totalElements ?? 0;
  const totalPages = assignmentsData?.totalPages ?? 0;

  console.log('Store ID:', storeId);
  console.log('Store Detail:', store);
  console.log('Store Assignments:', assignments);

  // Fetch All Active Staff profiles for the selector dropdown
  const { data: staffData, isLoading: isStaffLoading } = useStaffSearch({
    status: 'ACTIVE',
    size: 1000,
  });

  const activeStaffList = staffData?.content ?? [];

  // Filter staff list by search query to make selection easier
  const filteredStaffList = activeStaffList.filter(
    staff =>
      staff.fullName.toLowerCase().includes(staffSearchQuery.toLowerCase()) ||
      staff.employeeCode.toLowerCase().includes(staffSearchQuery.toLowerCase())
  );

  // Assignment Mutations
  const createMutation = useCreateAssignment(storeId || '');
  const updateMutation = useUpdateAssignment(storeId || '');
  const deleteMutation = useDeleteAssignment(storeId || '');

  // Form Setup
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      staffId: '',
      joinedAt: new Date().toISOString().split('T')[0],
      leftAt: '',
      status: 'ACTIVE',
    },
  });

  // Effect to sync form when editing
  useEffect(() => {
    if (editingAssignment) {
      reset({
        staffId: editingAssignment.staffId,
        joinedAt: editingAssignment.joinedAt ? editingAssignment.joinedAt.split('T')[0] : '',
        leftAt: editingAssignment.leftAt ? editingAssignment.leftAt.split('T')[0] : '',
        status: editingAssignment.status,
      });
    } else {
      reset({
        staffId: '',
        joinedAt: new Date().toISOString().split('T')[0],
        leftAt: '',
        status: 'ACTIVE',
      });
      setStaffSearchQuery('');
    }
  }, [editingAssignment, reset]);

  // Form submit handler
  const onSubmit = async (data: FormValues) => {
    console.log('Submitting Form with data:', data);
    if (!storeId) return;

    try {
      if (editingAssignment) {
        // Update existing assignment
        await updateMutation.mutateAsync({
          id: editingAssignment.id,
          data: {
            joinedAt: data.joinedAt || undefined,
            leftAt: data.leftAt || undefined,
            status: data.status,
          },
        });
        setEditingAssignment(null);
      } else {
        // Create new assignment
        await createMutation.mutateAsync({
          storeId,
          staffId: data.staffId,
          joinedAt: data.joinedAt || undefined,
          leftAt: data.leftAt || undefined,
          status: data.status,
        });
      }
      reset({
        staffId: '',
        joinedAt: new Date().toISOString().split('T')[0],
        leftAt: '',
        status: 'ACTIVE',
      });
      setStaffSearchQuery('');
    } catch (error: any) {
      // Errors handled by mutation onError
    }
  };

  // Handle Edit click
  const handleEditClick = (assignment: StoreAssignment) => {
    setEditingAssignment(assignment);
  };

  // Handle Cancel Edit click
  const handleCancelEdit = () => {
    setEditingAssignment(null);
  };

  // Handle Delete click
  const handleDeleteClick = (id: string) => {
    console.log('Initiating delete for assignment ID:', id);
    setAssignmentToDelete(id);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!assignmentToDelete) return;
    try {
      await deleteMutation.mutateAsync(assignmentToDelete);
      if (editingAssignment?.id === assignmentToDelete) {
        setEditingAssignment(null);
      }
    } catch (error) {
    } finally {
      setIsDeleteConfirmOpen(false);
      setAssignmentToDelete(null);
    }
  };

  // Helper labels and colors
  const getStatusBadgeColor = (status: AssignmentStatus) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20';
      case 'INACTIVE':
        return 'bg-slate-500/10 text-slate-500 border border-slate-500/20';
      case 'MOVED':
        return 'bg-amber-500/10 text-amber-600 border border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-500 border border-slate-500/20';
    }
  };

  const getStatusLabel = (status: AssignmentStatus) => {
    switch (status) {
      case 'ACTIVE':
        return 'Đang hoạt động';
      case 'INACTIVE':
        return 'Tạm dừng';
      case 'MOVED':
        return 'Đã di chuyển';
      default:
        return status;
    }
  };

  const formatAuditUser = (val?: string) => {
    if (!val) return 'SYSTEM';
    if (val.toLowerCase() === 'system') return 'SYSTEM';
    if (val.length > 8) {
      return `USR-${val.slice(0, 8).toUpperCase()}`;
    }
    return val;
  };

  const renderAuditBadge = (val?: string) => {
    const display = formatAuditUser(val);
    const isSystem = display === 'SYSTEM';
    return (
      <span
        title={val}
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold leading-none whitespace-nowrap ${
          isSystem
            ? 'bg-slate-100 text-slate-500 border border-slate-200/50'
            : 'bg-indigo-50 text-indigo-600 border border-indigo-100/50'
        }`}
      >
        <span className={`w-1 h-1 rounded-full ${isSystem ? 'bg-slate-400' : 'bg-indigo-400'}`}></span>
        {display}
      </span>
    );
  };

  if (isStoreLoading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-brand"></div>
        <p className="text-sm font-semibold text-on-surface/50">Đang tải thông tin cửa hàng...</p>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-16 h-16 rounded-2xl bg-error-brand/10 flex items-center justify-center text-error-brand">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-base font-bold text-on-surface">Không tìm thấy cửa hàng</p>
          <p className="text-sm text-on-surface/50">ID cửa hàng không tồn tại hoặc đã bị xóa.</p>
        </div>
        <button
          onClick={() => navigate('/stores')}
          className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs and back action */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/stores')}
          className="group flex items-center gap-2 text-sm font-bold text-on-surface/60 hover:text-primary-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Quay lại Quản lý Cửa hàng</span>
        </button>
      </div>

      {/* Premium Bento Store Header */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-6 md:p-8 rounded-[32px] text-white shadow-xl shadow-indigo-600/10 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute right-0 top-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-[200px] h-[200px] bg-white/5 rounded-full blur-3xl translate-y-1/3 pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1 min-w-0 w-full">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner flex-shrink-0 aspect-square">
              <Store className="w-8 h-8 text-white" />
            </div>
            <div className="min-w-0 flex-1 w-full">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black font-display tracking-tight leading-tight">
                  {store.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 border border-white/30 whitespace-nowrap">
                  {store.code}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs font-semibold text-white/80">
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-white/50 flex-shrink-0" />
                  <span className="truncate">
                    {[store.addressLine, store.ward, store.district, store.province].filter(Boolean).join(', ') || 'Chưa cập nhật địa chỉ'}
                  </span>
                </div>
                {store.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-white/50 flex-shrink-0" />
                    <span>{store.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-stretch lg:self-auto justify-start lg:justify-end flex-shrink-0">
            <div className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl">
              <div className="text-[10px] uppercase font-black tracking-widest text-white/50">Trạng thái</div>
              <div className="text-sm font-bold mt-0.5 whitespace-nowrap">
                {store.status === 'ACTIVE' ? 'Hoạt động' : store.status === 'INACTIVE' ? 'Ngưng hoạt động' : 'Bảo trì'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout - Grid Form and Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* LEFT COLUMN: Premium Sidebar Assignment Form */}
        <div className="lg:col-span-1 bg-white p-6 rounded-[28px] border border-outline-variant/10 shadow-[0_8px_30px_rgb(0,0,0,0.03)] space-y-6">
          <div>
            <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
              {editingAssignment ? (
                <>
                  <Edit2 className="w-5 h-5 text-indigo-500" />
                  <span>Cập nhật Phân công</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5 text-primary-brand" />
                  <span>Phân công nhân sự</span>
                </>
              )}
            </h2>
            <p className="text-xs text-on-surface/50 mt-1">
              {editingAssignment
                ? 'Điều chỉnh trạng thái và khoảng thời gian phân công.'
                : 'Thêm một nhân viên hoạt động trong hệ thống vào cửa hàng.'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Staff Selector - Disabled during edit */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-on-surface/50">
                Nhân viên
              </label>

              {editingAssignment ? (
                // Display text when editing
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-slate-700">{editingAssignment.staffName}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">{editingAssignment.employeeCode}</div>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 rounded text-slate-500">
                    Không thể đổi
                  </span>
                </div>
              ) : (
                // Searchable dropdown list when creating
                <div className="space-y-2">
                  <Controller
                    name="staffId"
                    control={control}
                    render={({ field }) => (
                      <div className="relative group">
                        {/* Search Input Filter for selector */}
                        <div className="relative mb-2">
                          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/30">
                            <Search className="w-4 h-4" />
                          </div>
                          <input
                            type="text"
                            placeholder="Gõ để lọc nhân viên..."
                            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-primary-brand transition-all font-medium"
                            value={staffSearchQuery}
                            onChange={(e) => setStaffSearchQuery(e.target.value)}
                          />
                        </div>

                        <select
                          className={`w-full px-3 py-2.5 text-sm bg-white border ${errors.staffId ? 'border-red-500' : 'border-outline-variant/30'
                            } rounded-xl focus:outline-none focus:ring-4 focus:ring-primary-brand/5 focus:border-primary-brand transition-all cursor-pointer font-bold text-on-surface/80 appearance-none`}
                          value={field.value || ''}
                          onChange={(e) => {
                            console.log('Dropdown selected staff ID:', e.target.value);
                            field.onChange(e.target.value);
                          }}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        >
                          <option value="">-- Chọn nhân sự --</option>
                          {isStaffLoading ? (
                            <option disabled>Đang tải nhân viên...</option>
                          ) : filteredStaffList.length === 0 ? (
                            <option disabled>Không tìm thấy nhân sự phù hợp</option>
                          ) : (
                            filteredStaffList.map((staff) => {
                              // Prevent re-assigning if already active in this store
                              const isAlreadyAssigned = assignments.some(
                                a => a.staffId === staff.id && a.status === 'ACTIVE'
                              );

                              return (
                                <option
                                  key={staff.id}
                                  value={staff.id}
                                  disabled={isAlreadyAssigned}
                                >
                                  {staff.fullName} ({staff.employeeCode}) {staff.position ? `- ${staff.position}` : ''} {isAlreadyAssigned ? '(Đang hoạt động)' : ''}
                                </option>
                              );
                            })
                          )}
                        </select>
                        <div className="absolute right-3 bottom-3 pointer-events-none text-on-surface/20">
                          <span className="material-symbols-outlined text-[18px]">expand_more</span>
                        </div>
                      </div>
                    )}
                  />
                  {errors.staffId && (
                    <p className="text-xs text-red-500 font-bold flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.staffId.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Dates (Joined & Left) */}
            <div className="grid grid-cols-2 gap-4">
              {/* Joined Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-on-surface/50 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-on-surface/30" />
                  <span>Ngày vào</span>
                </label>
                <input
                  type="date"
                  className={`w-full px-3 py-2 text-sm bg-white border ${errors.joinedAt ? 'border-red-500' : 'border-outline-variant/30'
                    } rounded-xl focus:outline-none focus:border-primary-brand transition-all text-on-surface/70 font-semibold`}
                  {...register('joinedAt')}
                />
                {errors.joinedAt && (
                  <p className="text-xs text-red-500 font-bold mt-1">
                    {errors.joinedAt.message}
                  </p>
                )}
              </div>

              {/* Left Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-on-surface/50 flex items-center gap-1">
                  <CalendarRange className="w-3.5 h-3.5 text-on-surface/30" />
                  <span>Ngày rời</span>
                </label>
                <input
                  type="date"
                  className={`w-full px-3 py-2 text-sm bg-white border ${errors.leftAt ? 'border-red-500' : 'border-outline-variant/30'
                    } rounded-xl focus:outline-none focus:border-primary-brand transition-all text-on-surface/70 font-semibold`}
                  {...register('leftAt')}
                />
                {errors.leftAt && (
                  <p className="text-xs text-red-500 font-bold mt-1">
                    {errors.leftAt.message}
                  </p>
                )}
              </div>
            </div>

            {/* Status Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-on-surface/50 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-on-surface/30" />
                <span>Trạng thái làm việc</span>
              </label>
              <div className="relative">
                <select
                  className={`w-full px-3 py-2.5 text-sm bg-white border ${errors.status ? 'border-red-500' : 'border-outline-variant/30'
                    } rounded-xl focus:outline-none focus:border-primary-brand transition-all cursor-pointer font-bold text-on-surface/80 appearance-none`}
                  {...register('status')}
                >
                  <option value="ACTIVE">Đang hoạt động (ACTIVE)</option>
                  <option value="INACTIVE">Tạm dừng (INACTIVE)</option>
                  <option value="MOVED">Đã di chuyển (MOVED)</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface/20">
                  <span className="material-symbols-outlined text-[18px]">expand_more</span>
                </div>
              </div>
              {errors.status && (
                <p className="text-xs text-red-500 font-bold mt-1">
                  {errors.status.message}
                </p>
              )}
            </div>

            {/* Actions Buttons */}
            <div className="pt-2 flex items-center gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 py-3 text-sm font-bold text-white transition-all rounded-xl shadow-md ${editingAssignment
                    ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/15'
                    : 'bg-primary-brand hover:opacity-90 shadow-primary-brand/15'
                  } flex items-center justify-center gap-1.5`}
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-4.5 w-4.5 border-b-2 border-white"></div>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">save</span>
                    {editingAssignment ? 'Cập nhật' : 'Phân công ngay'}
                  </>
                )}
              </button>

              {editingAssignment && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-3 text-sm font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Table showing Assignments list & History */}
        <div className="lg:col-span-2 bg-white rounded-[28px] border border-outline-variant/10 shadow-[0_8px_30px_rgb(0,0,0,0.03)] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="px-6 py-5 border-b border-outline-variant/10 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="text-base font-bold text-on-surface flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-500" />
                <span>Nhân sự đang làm việc & Lịch sử</span>
              </h3>
              <p className="text-xs text-on-surface/50 mt-0.5">
                Tổng cộng {totalElements} lượt phân công nhân sự.
              </p>
            </div>
            {isAssignmentsFetching && (
              <RefreshCw className="w-4 h-4 text-primary-brand animate-spin" />
            )}
          </div>

          {/* Search and Filters */}
          <div className="px-6 py-4 border-b border-outline-variant/10 bg-slate-50/20 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/30">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="Tìm nhân sự theo tên, mã..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-outline-variant/30 rounded-xl focus:outline-none focus:border-primary-brand transition-all font-semibold text-on-surface/85"
                value={searchKeyword}
                onChange={(e) => {
                  setSearchKeyword(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <select
              className="px-3 py-2 text-xs bg-white border border-outline-variant/30 rounded-xl focus:outline-none focus:border-primary-brand font-bold text-on-surface/75 appearance-none min-w-[150px] cursor-pointer"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="INACTIVE">Tạm dừng</option>
              <option value="MOVED">Đã di chuyển</option>
            </select>
          </div>

          {/* List/Table */}
          {isAssignmentsLoading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand"></div>
            </div>
          ) : assignments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-on-surface">Chưa có nhân sự nào được phân công</p>
                <p className="text-xs text-on-surface/50">Sử dụng biểu mẫu bên trái để thêm nhân sự vào cửa hàng này.</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/30">
                    <th className="px-5 py-3 text-[10px] font-bold tracking-widest uppercase text-on-surface/40 whitespace-nowrap">
                      Nhân viên
                    </th>
                    <th className="px-5 py-3 text-[10px] font-bold tracking-widest uppercase text-on-surface/40 whitespace-nowrap">
                      Chức vụ
                    </th>
                    <th className="px-5 py-3 text-[10px] font-bold tracking-widest uppercase text-on-surface/40 whitespace-nowrap">
                      Thời gian
                    </th>
                    <th className="px-5 py-3 text-[10px] font-bold tracking-widest uppercase text-on-surface/40 whitespace-nowrap">
                      Trạng thái
                    </th>
                    <th className="px-5 py-3 text-[10px] font-bold tracking-widest uppercase text-right text-on-surface/40 whitespace-nowrap">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {assignments.map((item) => {
                    const isActiveRow = editingAssignment?.id === item.id;

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors duration-200 ${isActiveRow
                            ? 'bg-indigo-50/50'
                            : 'hover:bg-primary-brand/[0.01]'
                          }`}
                      >
                        {/* Staff profile summary */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0 aspect-square">
                              <UserCheck className="w-5 h-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-bold text-on-surface whitespace-nowrap truncate" title={item.staffName}>
                                {item.staffName}
                              </div>
                              <div className="mt-0.5 min-w-0">
                                <span className="text-[10px] font-mono text-on-surface/40 font-medium whitespace-nowrap">
                                  {item.employeeCode}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Position (Chức vụ) */}
                        <td className="px-5 py-4 whitespace-nowrap">
                          {item.position ? (
                            <span className="text-xs font-semibold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded whitespace-nowrap inline-block leading-none border border-indigo-100/50">
                              {item.position}
                            </span>
                          ) : (
                            <span className="text-xs text-on-surface/30 italic">Chưa xác định</span>
                          )}
                        </td>

                        {/* Joined & Left date range */}
                        <td className="px-5 py-4 whitespace-nowrap text-xs text-on-surface/75">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 font-medium">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-500/70 w-8">Vào:</span>
                              <span>{formatDate(item.joinedAt) || '—'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 font-medium">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-rose-500/70 w-8">Rời:</span>
                              <span>{formatDate(item.leftAt) || 'Chưa xác định'}</span>
                            </div>
                          </div>
                        </td>

                        {/* Assignment status badge */}
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusBadgeColor(item.status)}`}>
                            {getStatusLabel(item.status)}
                          </span>
                        </td>

                        {/* Operations buttons */}
                        <td className="px-5 py-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleEditClick(item)}
                              className="p-2 text-on-surface/40 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                              title="Chỉnh sửa phân công"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(item.id)}
                              className="p-2 text-on-surface/40 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                              title="Hủy phân công"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              {/* Pagination Controls */}
              <Pagination
                currentPage={currentPage}
                pageSize={pageSize}
                totalPage={totalPages}
                totalElements={totalElements}
                handlePagination={(page) => setCurrentPage(page)}
              />
            </div>
          )}
        </div>
      </div>
      
      <ConfirmModal
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setAssignmentToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Xác nhận hủy phân công?"
        description="Bạn có chắc chắn muốn hủy phân công cho nhân sự này khỏi cửa hàng? Hành động này không thể hoàn tác."
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
