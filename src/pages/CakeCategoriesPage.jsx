import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useCakeCategories } from '@/hooks/useCakeCategories';

const CakeCategoriesPage = () => {
  const { categories, isLoading, error } = useCakeCategories();
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="text-center">
            <div className="inline-block w-12 h-12 rounded-full border-3 border-pink-200 border-t-pink-500 animate-spin mb-4"></div>
            <p className="text-[#5A3E55] font-medium">جاري تحميل الفئات...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="text-center">
            <p className="text-red-500 font-medium mb-4">حدث خطأ في تحميل الفئات</p>
            <Button
              onClick={() => window.location.reload()}
              className="gradient-bg text-white"
            >
              إعادة محاولة
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50">
        <div className="container mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 className="text-4xl font-bold text-[#FF2F92] mb-4">فئات الكيكات</h1>
            <p className="text-[#5A3E55] text-lg">
              استكشف جميع فئات الكيكات الخاصة بنا
            </p>
          </motion.div>

          {categories.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[#5A3E55] text-lg">لا توجد فئات متاحة حالياً</p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {categories.map((category) => (
                <motion.div
                  key={category.id}
                  variants={itemVariants}
                  whileHover={{ translateY: -8 }}
                  onClick={() => navigate(`/products?category_id=${category.id}`)}
                  className="cursor-pointer"
                >
                  <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 h-full flex flex-col items-center justify-center text-center">
                    <div className="mb-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-pink-100 to-rose-100 rounded-full flex items-center justify-center mx-auto">
                        <span className="text-3xl">🎂</span>
                      </div>
                    </div>
                    <h2 className="text-xl font-bold text-[#FF2F92] mb-2">
                      {category.name_ar}
                    </h2>
                    {category.name_en && (
                      <p className="text-sm text-[#5A3E55]/60 mb-4">
                        {category.name_en}
                      </p>
                    )}
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/products?category_id=${category.id}`);
                      }}
                      className="gradient-bg text-white mt-4"
                    >
                      عرض الكيكات
                    </Button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CakeCategoriesPage;
