import { useState, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';
import {
  storeConfigAPI,
  cakesAPI,
  bookingsAPI,
  adminsAPI,
  getStoreDashboard,
  getCakeWithBookings,
} from '@/lib/storeAdminService';

/**
 * Hook for managing store admin operations
 */
export function useStoreAdminAPI() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleError = useCallback((error, context) => {
    const message = error instanceof Error ? error.message : 'An error occurred';
    setError(message);
    toast({
      title: 'Error',
      description: `${context}: ${message}`,
      variant: 'destructive',
    });
    console.error(`${context}:`, error);
  }, [toast]);

  const handleSuccess = useCallback((message) => {
    setError(null);
    toast({
      title: 'Success',
      description: message,
    });
  }, [toast]);

  // ==================== STORE CONFIG ====================

  const getStoreConfig = useCallback(async () => {
    try {
      setLoading(true);
      const config = await storeConfigAPI.getConfig();
      return config;
    } catch (error) {
      handleError(error, 'Failed to fetch store config');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const updateStoreConfig = useCallback(async (config) => {
    try {
      setLoading(true);
      const updated = await storeConfigAPI.updateConfig(config);
      handleSuccess('Store configuration updated successfully');
      return updated;
    } catch (error) {
      handleError(error, 'Failed to update store config');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const toggleStoreStatus = useCallback(async (isOpen) => {
    try {
      setLoading(true);
      const updated = await storeConfigAPI.toggleStoreStatus(isOpen);
      handleSuccess(`Store is now ${isOpen ? 'open' : 'closed'}`);
      return updated;
    } catch (error) {
      handleError(error, 'Failed to toggle store status');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  // ==================== CAKES ====================

  const getCakes = useCallback(async () => {
    try {
      setLoading(true);
      const cakes = await cakesAPI.getCakes();
      return cakes;
    } catch (error) {
      handleError(error, 'Failed to fetch cakes');
      return [];
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const getCake = useCallback(async (cakeId) => {
    try {
      setLoading(true);
      const cake = await cakesAPI.getCakeById(cakeId);
      return cake;
    } catch (error) {
      handleError(error, 'Failed to fetch cake');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const createCake = useCallback(async (cakeData) => {
    try {
      setLoading(true);
      const newCake = await cakesAPI.createCake(cakeData);
      handleSuccess('Cake created successfully');
      return newCake;
    } catch (error) {
      handleError(error, 'Failed to create cake');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const updateCake = useCallback(async (cakeId, cakeData) => {
    try {
      setLoading(true);
      const updated = await cakesAPI.updateCake(cakeId, cakeData);
      handleSuccess('Cake updated successfully');
      return updated;
    } catch (error) {
      handleError(error, 'Failed to update cake');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const deleteCake = useCallback(async (cakeId) => {
    try {
      setLoading(true);
      await cakesAPI.deleteCake(cakeId);
      handleSuccess('Cake deleted successfully');
      return true;
    } catch (error) {
      handleError(error, 'Failed to delete cake');
      return false;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const toggleCakeAvailability = useCallback(async (cakeId, available) => {
    try {
      setLoading(true);
      const updated = await cakesAPI.toggleAvailability(cakeId, available);
      handleSuccess(`Cake is now ${available ? 'available' : 'unavailable'}`);
      return updated;
    } catch (error) {
      handleError(error, 'Failed to toggle cake availability');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const updateCakeMaxQuantity = useCallback(async (cakeId, maxQuantity) => {
    try {
      setLoading(true);
      const updated = await cakesAPI.updateMaxQuantity(cakeId, maxQuantity);
      handleSuccess('Max quantity updated successfully');
      return updated;
    } catch (error) {
      handleError(error, 'Failed to update max quantity');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  // ==================== BOOKINGS ====================

  const getAllBookings = useCallback(async () => {
    try {
      setLoading(true);
      const bookings = await bookingsAPI.getAllBookings();
      return bookings;
    } catch (error) {
      handleError(error, 'Failed to fetch bookings');
      return [];
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const getBookingsByCake = useCallback(async (cakeId) => {
    try {
      setLoading(true);
      const bookingData = await bookingsAPI.getBookingsByCake(cakeId);
      return bookingData;
    } catch (error) {
      handleError(error, 'Failed to fetch cake bookings');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const updateBookingStatus = useCallback(async (bookingId, status) => {
    try {
      setLoading(true);
      const updated = await bookingsAPI.updateBookingStatus(bookingId, status);
      handleSuccess(`Booking status updated to ${status}`);
      return updated;
    } catch (error) {
      handleError(error, 'Failed to update booking status');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const confirmBooking = useCallback(async (bookingId) => {
    try {
      setLoading(true);
      const updated = await bookingsAPI.confirmBooking(bookingId);
      handleSuccess('Booking confirmed successfully');
      return updated;
    } catch (error) {
      handleError(error, 'Failed to confirm booking');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const cancelBooking = useCallback(async (bookingId) => {
    try {
      setLoading(true);
      const updated = await bookingsAPI.cancelBooking(bookingId);
      handleSuccess('Booking cancelled successfully');
      return updated;
    } catch (error) {
      handleError(error, 'Failed to cancel booking');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  // ==================== ADMINS ====================

  const getAdmins = useCallback(async () => {
    try {
      setLoading(true);
      const admins = await adminsAPI.getAdmins();
      return admins;
    } catch (error) {
      handleError(error, 'Failed to fetch admins');
      return [];
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const createAdmin = useCallback(async (adminData) => {
    try {
      setLoading(true);
      const newAdmin = await adminsAPI.createAdmin(adminData);
      handleSuccess('Admin created successfully');
      return newAdmin;
    } catch (error) {
      handleError(error, 'Failed to create admin');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const updateAdmin = useCallback(async (adminId, adminData) => {
    try {
      setLoading(true);
      const updated = await adminsAPI.updateAdmin(adminId, adminData);
      handleSuccess('Admin updated successfully');
      return updated;
    } catch (error) {
      handleError(error, 'Failed to update admin');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  const deleteAdmin = useCallback(async (adminId) => {
    try {
      setLoading(true);
      await adminsAPI.deleteAdmin(adminId);
      handleSuccess('Admin deleted successfully');
      return true;
    } catch (error) {
      handleError(error, 'Failed to delete admin');
      return false;
    } finally {
      setLoading(false);
    }
  }, [handleError, handleSuccess]);

  // ==================== BATCH OPERATIONS ====================

  const getStoreDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const dashboard = await getStoreDashboard();
      return dashboard;
    } catch (error) {
      handleError(error, 'Failed to fetch dashboard data');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const getCakeFullData = useCallback(async (cakeId) => {
    try {
      setLoading(true);
      const cakeData = await getCakeWithBookings(cakeId);
      return cakeData;
    } catch (error) {
      handleError(error, 'Failed to fetch cake data');
      return null;
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  return {
    // State
    loading,
    error,
    setError,

    // Store Config
    getStoreConfig,
    updateStoreConfig,
    toggleStoreStatus,

    // Cakes
    getCakes,
    getCake,
    createCake,
    updateCake,
    deleteCake,
    toggleCakeAvailability,
    updateCakeMaxQuantity,

    // Bookings
    getAllBookings,
    getBookingsByCake,
    updateBookingStatus,
    confirmBooking,
    cancelBooking,

    // Admins
    getAdmins,
    createAdmin,
    updateAdmin,
    deleteAdmin,

    // Batch Operations
    getStoreDashboardData,
    getCakeFullData,
  };
}
