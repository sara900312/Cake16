import React from 'react';
import ComingSoon from '@/components/admin/ComingSoon';
import { Settings } from 'lucide-react';

const AdminSettingsPage = () => {
  return (
    <ComingSoon
      icon={Settings}
      title="إعدادات المتجر"
      description="تعديل اسم المتجر، حالة المتجر، والإعدادات العامة الأخرى."
    />
  );
};

export default AdminSettingsPage;
