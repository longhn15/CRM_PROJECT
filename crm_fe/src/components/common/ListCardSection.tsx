import React from 'react';

type ListCardSectionProps = {
  isFetching?: boolean;
  isLoading?: boolean;
  isEmpty: boolean;
  emptyContent: React.ReactNode;
  loadingContent?: React.ReactNode;
  children: React.ReactNode;
  pagination?: React.ReactNode;
  loadingLabel?: string;
  className?: string;
};

const ListCardSection: React.FC<ListCardSectionProps> = ({
  isFetching,
  isLoading,
  isEmpty,
  emptyContent,
  loadingContent,
  children,
  pagination,
  loadingLabel = 'Đang tải dữ liệu...',
  className = 'bg-white rounded-3xl border border-outline-variant/20 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col',
}) => {
  return (
    <div className={className}>
      {isFetching ? (
        <div className="px-6 py-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-slate-400 border-b border-slate-100 bg-slate-50/50">
          <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-primary-brand" />
          <span>{loadingLabel}</span>
        </div>
      ) : null}

      {isLoading ? (
        loadingContent ?? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-brand" />
          </div>
        )
      ) : isEmpty ? (
        emptyContent
      ) : (
        <>
          {children}
          {pagination}
        </>
      )}
    </div>
  );
};

export default ListCardSection;
