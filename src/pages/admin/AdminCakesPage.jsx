import React, { useState, useEffect } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';
import { useQueryClient } from '@tanstack/react-query';
import AdminLayout from '@/components/admin/AdminLayout';
import { Loader2, Cake, Trash2, Edit2, Plus, Search, X, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import { useCakeCategories } from '@/hooks/useCakeCategories';

const AdminCakesPage = () => {
  const { supabase } = useSupabase();
  const queryClient = useQueryClient();
  const { categories } = useCakeCategories();
  const [cakes, setCakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCake, setEditingCake] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    name_ar: '',
    name_en: '',
    description: '',
    base_price: '',
    image: null,
    available: true,
    max_quantity: 6,
    category_id: null,
  });

  useEffect(() => {
    loadCakes();
  }, [supabase]);

  const loadCakes = async () => {
    if (!supabase) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('cakes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCakes(data || []);
    } catch (error) {
      console.error('Error loading cakes:', error);
      toast({
        title: 'خطأ',
        description: 'فشل تحميل المخزون',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cake = null) => {
    if (cake) {
      setEditingCake(cake);
      setFormData({
        name_ar: cake.name_ar || '',
        name_en: cake.name_en || '',
        description: cake.description || '',
        base_price: cake.base_price || '',
        image: null,
        available: cake.available ?? true,
        max_quantity: cake.max_quantity || 6,
        category_id: cake.category_id || null,
      });
      if (cake.image) {
        setImagePreview(cake.image);
      }
    } else {
      setEditingCake(null);
      setFormData({
        name_ar: '',
        name_en: '',
        description: '',
        base_price: '',
        image: null,
        available: true,
        max_quantity: 6,
        category_id: null,
      });
      setImagePreview(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCake(null);
    setFormData({
      name_ar: '',
      name_en: '',
      description: '',
      base_price: '',
      image: null,
      available: true,
      max_quantity: 6,
      category_id: null,
    });
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file) => {
    try {
      if (!file) return null;

      const fileName = `cake_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      console.log('Uploading image:', fileName);

      const { data, error } = await supabase.storage
        .from('cakes')
        .upload(fileName, file);

      if (error) {
        console.error('Upload error:', error);
        throw new Error(`فشل رفع الصورة: ${error.message}`);
      }

      const { data: publicData } = supabase.storage
        .from('cakes')
        .getPublicUrl(fileName);

      console.log('Image uploaded successfully:', publicData.publicUrl);
      return publicData.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name_ar || !formData.name_en || !formData.base_price) {
      toast({
        title: 'خطأ',
        description: 'يرجى ملء جميع الحقول المطلوبة (الاسم بالعربية والإنجليزية والسعر)',
        variant: 'destructive',
      });
      return;
    }

    if (!supabase) {
      toast({
        title: 'خطأ في الاتصال',
        description: 'لم يتم الاتصال بقاعدة البيانات بعد',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = editingCake?.image || null;

      // Upload new image if provided
      if (formData.image) {
        try {
          console.log('جاري رفع الصورة...');
          imageUrl = await uploadImage(formData.image);
          console.log('تم رفع الصورة بنجاح:', imageUrl);
        } catch (imageError) {
          console.warn('تحذير: فشل رفع الصورة، سيتم الحفظ بدون صورة', imageError);
          // Continue without image - don't block save
          imageUrl = editingCake?.image || null;
        }
      }

      const cakeData = {
        name_ar: formData.name_ar.trim(),
        name_en: formData.name_en.trim(),
        description: formData.description.trim(),
        base_price: parseFloat(formData.base_price),
        image: imageUrl,
        available: formData.available,
        max_quantity: parseInt(formData.max_quantity) || 6,
        category_id: formData.category_id || null,
      };

      console.log('جاري حفظ بيانات الكيك:', cakeData);

      if (editingCake) {
        // Update existing cake
        const { error } = await supabase
          .from('cakes')
          .update(cakeData)
          .eq('id', editingCake.id);

        if (error) {
          console.error('خطأ في التحديث:', error);
          throw new Error(`فشل تحديث الكيك: ${error.message || error.code}`);
        }

        console.log('تم تحديث الكيك بنجاح');
        setCakes(cakes.map(cake =>
          cake.id === editingCake.id ? { ...cake, ...cakeData, id: editingCake.id } : cake
        ));

        // Invalidate all cake-related queries to refresh products page
        await queryClient.invalidateQueries({ queryKey: ['cakes'] });

        toast({
          title: 'نجح',
          description: 'تم تحديث الكيك بنجاح',
        });
      } else {
        // Create new cake
        const { data, error } = await supabase
          .from('cakes')
          .insert([cakeData])
          .select()
          .single();

        if (error) {
          console.error('خطأ في الإدراج:', error);
          throw new Error(`فشل إضافة الكيك: ${error.message || error.code}`);
        }

        console.log('تم إنشاء الكيك بنجاح');
        setCakes([data, ...cakes]);

        // Invalidate all cake-related queries to refresh products page
        await queryClient.invalidateQueries({ queryKey: ['cakes'] });

        toast({
          title: 'نجح',
          description: 'تم إضافة الكيك بنجاح',
        });
      }

      handleCloseModal();
    } catch (error) {
      console.error('خطأ في حفظ الكيك:', error);

      let errorMessage = 'فشل حفظ الكيك';
      if (error?.message?.includes('cakes')) {
        errorMessage = 'جدول الكيكات غير متاح. تحقق من قاعدة البيانات.';
      } else if (error?.message) {
        errorMessage = error.message;
      }

      toast({
        title: 'خطأ في الحفظ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل تريد حذف هذا الكيك؟')) return;

    try {
      const { error } = await supabase
        .from('cakes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setCakes(cakes.filter(cake => cake.id !== id));

      // Invalidate all cake-related queries to refresh products page
      queryClient.invalidateQueries({ queryKey: ['cakes'] });

      toast({
        title: 'نجح',
        description: 'تم حذف الكيك بنجاح',
      });
    } catch (error) {
      console.error('Error deleting cake:', error);
      toast({
        title: 'خطأ',
        description: 'فشل حذف الكيك',
        variant: 'destructive',
      });
    }
  };

  const filteredCakes = cakes.filter(cake =>
    cake.name_ar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cake.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cake.id?.toString().includes(searchTerm)
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#5A3E55]">إدارة الكيكات</h1>
            <p className="mt-1 text-gray-600">إجمالي: {cakes.length} كيك</p>
          </div>
          <Button
            onClick={() => handleOpenModal()}
            className="bg-[#C86496] hover:bg-[#A85280] text-white"
          >
            <Plus className="h-4 w-4 ml-2" />
            إضافة كيك جديد
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
          <Input
            placeholder="ابحث عن كيك..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10"
          />
        </div>

        {/* Table */}
        <div className="rounded-lg border border-gray-200 bg-white overflow-x-auto">
          {filteredCakes.length === 0 ? (
            <div className="p-12 text-center">
              <Cake className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">لا توجد كيكات في المخزون</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الاسم</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">السعر (د.ع)</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">فئة المخزن</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الحد الأقصى</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">متاح</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCakes.map((cake) => {
                  const cakeCategory = categories.find(c => c.id === cake.category_id);
                  return (
                    <tr key={cake.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-[#5A3E55]">
                        <div>
                          <p className="font-semibold">{cake.name_ar}</p>
                          <p className="text-xs text-gray-500">{cake.name_en}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{parseFloat(cake.base_price || 0).toLocaleString('ar-IQ')} د.ع</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {cakeCategory ? cakeCategory.name_ar || cakeCategory.name : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{cake.max_quantity || 6}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          cake.available
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {cake.available ? 'متاح' : 'غير متاح'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-blue-600 hover:bg-blue-50"
                            onClick={() => handleOpenModal(cake)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(cake.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-[#5A3E55]">
                {editingCake ? 'تعديل الكيك' : 'إضافة كيك جديد'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Image Upload */}
              <div>
                <Label className="text-right block text-[#5A3E55] mb-2">صورة المنتج</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-pink-500 transition">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="image-input"
                  />
                  <label htmlFor="image-input" className="cursor-pointer block">
                    {imagePreview ? (
                      <div className="space-y-2">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-32 w-32 object-cover rounded-lg mx-auto"
                        />
                        <p className="text-sm text-gray-600">اضغط لتغيير الصورة</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="h-8 w-8 text-gray-400 mx-auto" />
                        <p className="text-sm text-gray-600">اضغط لرفع صورة</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Names */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-right block text-[#5A3E55] mb-2">الاسم بالعربية *</Label>
                  <Input
                    value={formData.name_ar}
                    onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                    placeholder="مثال: كيك الشوكولاتة"
                    className="text-right"
                    dir="rtl"
                  />
                </div>
                <div>
                  <Label className="text-right block text-[#5A3E55] mb-2">الاسم بالإنجليزية *</Label>
                  <Input
                    value={formData.name_en}
                    onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                    placeholder="Example: Chocolate Cake"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <Label className="text-right block text-[#5A3E55] mb-2">الوصف</Label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="أضف وصف للكيك..."
                  className="w-full border border-gray-300 rounded-lg p-3 text-right"
                  dir="rtl"
                  rows="4"
                />
              </div>

              {/* Category */}
              <div>
                <Label className="text-right block text-[#5A3E55] mb-2">فئة المخزن</Label>
                <select
                  value={formData.category_id || ''}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value || null })}
                  className="w-full border border-gray-300 rounded-lg p-3"
                >
                  <option value="">بدون فئة</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name_ar || category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price and Quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-right block text-[#5A3E55] mb-2">السعر بالدينار العراقي (د.ع) *</Label>
                  <Input
                    type="number"
                    value={formData.base_price}
                    onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <Label className="text-right block text-[#5A3E55] mb-2">الحد الأقصى للطلب</Label>
                  <Input
                    type="number"
                    value={formData.max_quantity}
                    onChange={(e) => setFormData({ ...formData, max_quantity: e.target.value })}
                    placeholder="6"
                    min="1"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="available"
                  checked={formData.available}
                  onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="available" className="text-[#5A3E55]">متاح للطلب</Label>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-[#C86496] hover:bg-[#A85280] text-white"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      جاري الحفظ...
                    </>
                  ) : editingCake ? (
                    'تحديث الكيك'
                  ) : (
                    'إضافة الكيك'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseModal}
                  disabled={submitting}
                  className="flex-1"
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCakesPage;
