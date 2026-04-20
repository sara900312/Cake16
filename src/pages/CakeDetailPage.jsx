import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CakeMediaGalleryModal from '@/components/CakeMediaGalleryModal';
import CakeReservationModal from '@/components/CakeReservationModal';
import StoreStatusDisplay from '@/components/StoreStatusDisplay';
import CakeAvailabilityStatus from '@/components/CakeAvailabilityStatus';
import { getCakeById } from '@/lib/cakeService';
import { formatPrice } from '@/data/products';
import { toast } from '@/components/ui/use-toast';
import { useCakeAvailableBookings } from '@/hooks/useCakeAvailableBookings';
import { useStoreConfig } from '@/hooks/useStoreConfig';

const CakeDetailPage = () => {
  const { cakeId } = useParams();
  const navigate = useNavigate();
  const [cake, setCake] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [liked, setLiked] = useState(false);

  // Get booking availability info
  const { availability, isLoading: availabilityLoading } = useCakeAvailableBookings(cakeId ? parseInt(cakeId) : null, cake);
  const { config: storeConfig, isOpen: storeIsOpen } = useStoreConfig();

  useEffect(() => {
    const loadCake = async () => {
      try {
        setLoading(true);
        const data = await getCakeById(parseInt(cakeId));
        if (data) {
          setCake(data);
        } else {
          toast({
            title: 'خطأ',
            description: 'لم يتم العثور على الكيك',
            variant: 'destructive',
          });
          navigate('/beauty/products');
        }
      } catch (error) {
        console.error('Error loading cake:', error);
        toast({
          title: 'خطأ',
          description: 'حدث خطأ أثناء تحميل الكيك',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    if (cakeId) {
      loadCake();
    }
  }, [cakeId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block w-12 h-12 rounded-full border-3 border-pink-200 border-t-pink-500 animate-spin mb-4"></div>
            <p className="text-[#5A3E55] font-medium">جاري تحميل الكيك...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!cake) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="text-6xl mb-4">😢</div>
            <h1 className="text-2xl font-bold text-[#FF2F92] mb-2">لم يتم العثور على الكيك</h1>
            <p className="text-[#5A3E55]/70 mb-6">الكيك الذي تبحث عنه غير متاح</p>
            <Button
              onClick={() => navigate('/beauty/products')}
              className="gradient-bg text-white font-bold rounded-lg flex items-center justify-center gap-2 mx-auto"
            >
              <ArrowRight className="h-4 w-4" />
              العودة للمنتجات
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Collect all images
  const allImages = [
    cake.image,
    cake.image1,
    cake.image2,
    cake.image3,
  ].filter(Boolean);

  const hasMedia = allImages.length > 0 || cake.video_url;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex flex-col">
      <Header />

      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <Button
          onClick={() => navigate('/beauty/products')}
          variant="outline"
          className="border-[#FF2F92]/30 text-[#FF2F92] hover:bg-[#FF2F92]/10 hover:border-[#FF2F92]/60 rounded-lg flex items-center gap-2"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للمنتجات
        </Button>
      </div>

      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12"
        >
          {/* Left Column - Image/Gallery */}
          <div>
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="relative bg-gradient-to-br from-pink-50 to-rose-50 flex items-center justify-center" style={{ aspectRatio: '1 / 1' }}>
                {cake.image ? (
                  <img
                    src={cake.image}
                    alt={cake.name_en || cake.name}
                    className="w-full h-full object-contain p-4"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="text-6xl">🍰</div>';
                    }}
                  />
                ) : (
                  <div className="text-6xl">🍰</div>
                )}
              </div>
            </div>

            {/* View Gallery Button */}
            {hasMedia && (
              <motion.button
                onClick={() => setShowGalleryModal(true)}
                className="w-full mt-4 px-6 py-3 bg-white border-2 border-[#FF2F92] text-[#FF2F92] font-bold rounded-xl hover:bg-[#FF2F92]/10 transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                عرض الصور والفيديو
              </motion.button>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-[#1A1A1A] mb-2">
                  {cake.name_en || cake.name}
                </h1>
                {cake.name_ar && cake.name_ar !== cake.name_en && (
                  <p className="text-lg text-[#5A3E55]/70">
                    {cake.name_ar}
                  </p>
                )}
              </div>
              <button
                onClick={() => setLiked(!liked)}
                className="p-3 rounded-full bg-gray-100 hover:bg-pink-100 transition-colors"
              >
                <Heart
                  className={`h-6 w-6 transition-colors ${
                    liked ? 'fill-[#FF2F92] text-[#FF2F92]' : 'text-gray-600'
                  }`}
                />
              </button>
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="text-4xl font-bold text-[#FF2F92] mb-2">
                {formatPrice(cake.base_price || cake.price)}
              </div>
              {cake.max_quantity && (
                <p className="text-sm text-[#5A3E55]/60">
                  حد أقصى: {cake.max_quantity} حصة
                </p>
              )}
            </div>

            {/* Description */}
            {cake.description && (
              <div className="mb-8">
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-3">الوصف</h3>
                <p className="text-[#5A3E55] leading-relaxed text-base">
                  {cake.description}
                </p>
              </div>
            )}

            {/* Availability */}
            <div className="mb-8">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${
                cake.available
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  cake.available ? 'bg-green-700' : 'bg-red-700'
                }`}></div>
                <span className="font-semibold">
                  {cake.available ? 'متاح الآن' : 'غير متاح'}
                </span>
              </div>
            </div>

            {/* Store Status Display */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-6"
            >
              <StoreStatusDisplay showDetails={true} compact={false} />
            </motion.div>

            {/* Cake Availability Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <CakeAvailabilityStatus cakeId={cake?.id} cake={cake} showLabel={true} />
            </motion.div>

            {/* Action Buttons */}
            <div className="space-y-3 mt-auto">
              <div className="relative group">
                <motion.button
                  onClick={() => setShowReservationModal(true)}
                  disabled={!availability.canBook}
                  className={`w-full py-4 px-6 text-white font-bold text-lg rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                    availability.canBook
                      ? 'gradient-bg hover:opacity-90'
                      : 'bg-gray-400 cursor-not-allowed'
                  }`}
                  whileHover={availability.canBook ? { scale: 1.02 } : {}}
                  whileTap={availability.canBook ? { scale: 0.98 } : {}}
                >
                  احجز الآن
                </motion.button>

                {/* Tooltip for disabled state */}
                {!availability.canBook && availability.disableReason && (
                  <div className="absolute bottom-full left-0 right-0 mb-2 bg-gray-900 text-white text-sm rounded-lg py-2 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap transform -translate-x-1/2 left-1/2 z-50">
                    {availability.disableReason}
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                  </div>
                )}
              </div>

              <Button
                onClick={() => navigate('/beauty/products')}
                variant="outline"
                className="w-full border-[#FF2F92]/30 text-[#FF2F92] hover:bg-[#FF2F92]/10 hover:border-[#FF2F92]/60 font-bold rounded-xl py-4"
              >
                تصفح منتجات أخرى
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Additional Info */}
        {(cake.created_at || cake.type) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-4">معلومات إضافية</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cake.type && (
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-[#5A3E55] font-semibold">النوع:</span>
                  <span className="text-[#1A1A1A]">{cake.type}</span>
                </div>
              )}
              {cake.category && (
                <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                  <span className="text-[#5A3E55] font-semibold">الفئة:</span>
                  <span className="text-[#1A1A1A]">{cake.category}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </main>

      {/* Modals */}
      {showGalleryModal && (
        <CakeMediaGalleryModal
          cake={cake}
          isOpen={showGalleryModal}
          onClose={() => setShowGalleryModal(false)}
        />
      )}

      {showReservationModal && (
        <CakeReservationModal
          cake={cake}
          isOpen={showReservationModal}
          onClose={() => setShowReservationModal(false)}
        />
      )}

      <Footer />
    </div>
  );
};

export default CakeDetailPage;
