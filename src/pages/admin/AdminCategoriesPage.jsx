import React from 'react';
import ComingSoon from '@/components/admin/ComingSoon';
import { Tags } from 'lucide-react';

const AdminCategoriesPage = () => {
  return (
    <ComingSoon
      icon={Tags}
      title="إدارة الفئات"
      description="إنشاء وتعديل وحذف فئات الكيكات."
    />
  );
};

export default AdminCategoriesPage;
