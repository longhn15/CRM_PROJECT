import React, { useMemo, useState } from 'react';
import { PageHeader, Button, EmptyState } from '../../../components/common';
import { PageContainer } from '../../../app/layouts';
import { Plus } from 'lucide-react';
import { useDeletePromotion, usePromotions } from '../../../hooks/usePromotion';
import { Promotion } from '../../../types/promotion';
import PromotionForm from '../components/PromotionForm';
import PromotionTable from '../components/PromotionTable';

const PromotionListPage: React.FC = () => {
  const { data, isLoading } = usePromotions();
  const deletePromotion = useDeletePromotion();

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    mode: 'CREATE' | 'EDIT';
    promotion: Promotion | null;
  }>({
    isOpen: false,
    mode: 'CREATE',
    promotion: null,
  });

  const promotions = useMemo(() => {
    if (Array.isArray(data)) return data as Promotion[];
    if (Array.isArray((data as any)?.content)) return (data as any).content as Promotion[];
    return [];
  }, [data]);

  const openCreateModal = () => {
    setModalState({ isOpen: true, mode: 'CREATE', promotion: null });
  };

  const openEditModal = (promotion: Promotion) => {
    setModalState({ isOpen: true, mode: 'EDIT', promotion });
  };

  const closeModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleDelete = async (promotion: Promotion) => {
    const confirmed = window.confirm(`Bạn có chắc muốn xóa khuyến mãi "${promotion.code}"?`);
    if (!confirmed) return;
    await deletePromotion.mutateAsync(promotion.id);
  };

  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-8">
        <PageHeader
          title="Promotions"
          description="Create and manage promotional campaigns"
        />
        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={openCreateModal}
        >
          New Promotion
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
        {promotions.length === 0 ? (
          <EmptyState
            title="No promotions yet"
            description="Create a promotion to get started"
            action={
              <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={openCreateModal}>
                Create First Promotion
              </Button>
            }
          />
        ) : (
          <PromotionTable
            promotions={promotions}
            isLoading={isLoading}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
        )}
      </div>

      <PromotionForm
        isOpen={modalState.isOpen}
        onClose={closeModal}
        mode={modalState.mode}
        promotion={modalState.promotion}
      />
    </PageContainer>
  );
};

export default PromotionListPage;
