import React from 'react';
import AdminLayout from './AdminLayout';
import { AlertCircle } from 'lucide-react';

const ComingSoon = ({ icon: Icon, title, description }) => {
  return (
    <AdminLayout>
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center px-4 max-w-md">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
              {Icon ? (
                <Icon className="h-8 w-8 text-yellow-600" />
              ) : (
                <AlertCircle className="h-8 w-8 text-yellow-600" />
              )}
            </div>
          </div>
          <h1 className="text-2xl font-bold text-[#5A3E55] mb-3">{title}</h1>
          <p className="text-gray-600 mb-6">{description || 'هذه الميزة قيد الإنشاء حالياً'}</p>
          <div className="inline-block px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">سيتم إطلاق هذه الصفحة قريباً</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ComingSoon;
