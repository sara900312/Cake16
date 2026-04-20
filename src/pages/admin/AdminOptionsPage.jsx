import React from 'react';
import ComingSoon from '@/components/admin/ComingSoon';
import { Gift } from 'lucide-react';

const AdminOptionsPage = () => {
  return (
    <ComingSoon
      icon={Gift}
      title="خيارات الكيك"
      description="إضافة وتعديل خيارات الكيك (الأحجام، الأشكال، النكهات، الإضافات)."
    />
  );
};

export default AdminOptionsPage;
