import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Image as ImageIcon, Video } from 'lucide-react';

const CakeMediaGalleryModal = ({ cake, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('images'); // 'images' or 'video'
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!isOpen) return null;

  // Collect all images (main image + additional images)
  const allImages = [
    cake.image,
    cake.image1,
    cake.image2,
    cake.image3,
  ].filter(Boolean); // Remove null/undefined values

  const hasVideo = cake.video_url && cake.video_url.trim() !== '';

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
    if (e.key === 'Escape') onClose();
  };

  React.useEffect(() => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, allImages.length]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 flex items-center justify-between p-6 border-b border-gray-200 bg-white">
              <h2 className="text-xl font-bold text-[#FF2F92]">
                صور وفيديو {cake.name_en}
              </h2>
              <button
                onClick={onClose}
                className="text-gray-600 hover:bg-gray-100 rounded-full p-2 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 bg-gray-50">
              <button
                onClick={() => setActiveTab('images')}
                disabled={allImages.length === 0}
                className={`flex-1 py-3 px-4 font-semibold flex items-center justify-center gap-2 transition-colors ${
                  activeTab === 'images'
                    ? 'text-[#FF2F92] border-b-2 border-[#FF2F92] bg-white'
                    : 'text-gray-600 hover:text-[#FF2F92]'
                } ${allImages.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <ImageIcon className="h-4 w-4" />
                الصور ({allImages.length})
              </button>
              <button
                onClick={() => setActiveTab('video')}
                disabled={!hasVideo}
                className={`flex-1 py-3 px-4 font-semibold flex items-center justify-center gap-2 transition-colors ${
                  activeTab === 'video'
                    ? 'text-[#FF2F92] border-b-2 border-[#FF2F92] bg-white'
                    : 'text-gray-600 hover:text-[#FF2F92]'
                } ${!hasVideo ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Video className="h-4 w-4" />
                الفيديو
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Images Tab */}
              {activeTab === 'images' && (
                <div className="space-y-4">
                  {allImages.length > 0 ? (
                    <>
                      {/* Main Image Display */}
                      <div className="relative bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center" style={{ aspectRatio: '1 / 1' }}>
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={currentImageIndex}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="w-full h-full flex items-center justify-center"
                          >
                            <img
                              src={allImages[currentImageIndex]}
                              alt={`${cake.name_en} - صورة ${currentImageIndex + 1}`}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                e.target.src = '🍰';
                                e.target.className = 'text-6xl';
                              }}
                            />
                          </motion.div>
                        </AnimatePresence>

                        {/* Navigation Arrows */}
                        {allImages.length > 1 && (
                          <>
                            <button
                              onClick={prevImage}
                              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-[#FF2F92] rounded-full p-2 transition-all z-10"
                            >
                              <ChevronRight className="h-5 w-5" />
                            </button>
                            <button
                              onClick={nextImage}
                              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-[#FF2F92] rounded-full p-2 transition-all z-10"
                            >
                              <ChevronLeft className="h-5 w-5" />
                            </button>
                          </>
                        )}

                        {/* Image Counter */}
                        {allImages.length > 1 && (
                          <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm font-semibold">
                            {currentImageIndex + 1} / {allImages.length}
                          </div>
                        )}
                      </div>

                      {/* Thumbnail Gallery */}
                      {allImages.length > 1 && (
                        <div className="flex gap-3 overflow-x-auto pb-2">
                          {allImages.map((image, index) => (
                            <motion.button
                              key={index}
                              onClick={() => setCurrentImageIndex(index)}
                              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                                index === currentImageIndex
                                  ? 'border-[#FF2F92]'
                                  : 'border-gray-300 hover:border-[#FF2F92]'
                              }`}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <img
                                src={image}
                                alt={`صورة ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src = '';
                                  e.target.parentElement.className += ' bg-gray-200 flex items-center justify-center';
                                }}
                              />
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <ImageIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>لا توجد صور متاحة لهذا الكيك</p>
                    </div>
                  )}
                </div>
              )}

              {/* Video Tab */}
              {activeTab === 'video' && (
                <div className="space-y-4">
                  {hasVideo ? (
                    <>
                      <div className="relative bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center" style={{ aspectRatio: '9 / 16' }}>
                        <video
                          controls
                          className="w-full h-full object-cover"
                          src={cake.video_url}
                        >
                          المتصفح الخاص بك لا يدعم تشغيل الفيديو
                        </video>
                      </div>
                      <p className="text-sm text-gray-600 text-center">
                        تنسيق الفيديو: عمودي (9:16)
                      </p>
                    </>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>لا يوجد فيديو متاح لهذا الكيك</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Info */}
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
              <p className="text-xs text-gray-600 text-center">
                {activeTab === 'images' && allImages.length > 0 && (
                  <>استخدم الأسهم أو اضغط على الصور المصغرة للتنقل</>
                )}
                {activeTab === 'video' && hasVideo && (
                  <>يمكنك التحكم في الفيديو باستخدام أزرار التشغيل</>
                )}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CakeMediaGalleryModal;
