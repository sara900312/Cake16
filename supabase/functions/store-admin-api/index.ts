import { createClient } from 'npm:@supabase/supabase-js@2.42.0';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

// CORS Headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

// ==================== TYPE DEFINITIONS ====================
interface RequestBody {
  action: string;
  data?: any;
  userId?: string;
}

interface AdminAuthPayload {
  token?: string;
  userId?: string;
}

// ==================== HELPER FUNCTIONS ====================

/**
 * Initialize Supabase client
 */
function initSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * Verify user is admin
 */
async function verifyAdminAuth(
  supabase: any,
  authHeader?: string
): Promise<{ userId: string; isAdmin: boolean; error?: string }> {
  try {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { userId: '', isAdmin: false, error: 'Missing or invalid authorization header' };
    }

    const token = authHeader.replace('Bearer ', '');

    // Get user from token
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return { userId: '', isAdmin: false, error: 'Invalid token' };
    }

    // Check if user is admin
    const { data: userProfile, error: profileError } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !userProfile) {
      return { userId: user.id, isAdmin: false, error: 'User profile not found' };
    }

    const isAdmin = userProfile.role === 'admin';

    return { userId: user.id, isAdmin, error: isAdmin ? undefined : 'User is not an admin' };
  } catch (error) {
    return {
      userId: '',
      isAdmin: false,
      error: error instanceof Error ? error.message : 'Authentication error',
    };
  }
}

/**
 * Send error response
 */
function errorResponse(message: string, statusCode = 400, details?: string) {
  return new Response(
    JSON.stringify({ error: message, details }),
    { status: statusCode, headers: corsHeaders }
  );
}

/**
 * Send success response
 */
function successResponse(data: any, statusCode = 200) {
  return new Response(
    JSON.stringify({ success: true, data }),
    { status: statusCode, headers: corsHeaders }
  );
}

// ==================== STORE CONFIG ENDPOINTS ====================

async function handleStoreConfig(
  supabase: any,
  method: string,
  data?: any
) {
  if (method === 'GET') {
    try {
      const { data: config, error } = await supabase
        .from('store_config')
        .select('*')
        .single();

      if (error && error.code === 'PGRST116') {
        // Table is empty, return default
        return successResponse({
          store_open: true,
          open_time: '08:00',
          close_time: '22:00',
          open_days: [0, 1, 2, 3, 4, 5, 6],
          max_per_cake: 6,
        });
      }

      if (error) throw error;
      return successResponse(config);
    } catch (error) {
      return errorResponse('Failed to fetch store config', 500, String(error));
    }
  }

  if (method === 'PUT') {
    try {
      const { store_open, open_time, close_time, open_days, max_per_cake } = data;

      // Validate data
      if (typeof store_open !== 'undefined' && typeof store_open !== 'boolean') {
        return errorResponse('store_open must be a boolean');
      }

      if (open_time && !/^\d{2}:\d{2}$/.test(open_time)) {
        return errorResponse('open_time must be in HH:MM format');
      }

      if (close_time && !/^\d{2}:\d{2}$/.test(close_time)) {
        return errorResponse('close_time must be in HH:MM format');
      }

      if (max_per_cake && (typeof max_per_cake !== 'number' || max_per_cake < 1)) {
        return errorResponse('max_per_cake must be a positive number');
      }

      // Get or create config
      let { data: config, error: selectError } = await supabase
        .from('store_config')
        .select('id')
        .single();

      if (selectError && selectError.code === 'PGRST116') {
        // Create default config
        const { data: newConfig, error: insertError } = await supabase
          .from('store_config')
          .insert([{
            store_open: store_open ?? true,
            open_time: open_time ?? '08:00',
            close_time: close_time ?? '22:00',
            open_days: open_days ?? [0, 1, 2, 3, 4, 5, 6],
            max_per_cake: max_per_cake ?? 6,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }])
          .select()
          .single();

        if (insertError) throw insertError;
        return successResponse(newConfig, 201);
      }

      if (selectError) throw selectError;

      // Update existing config
      const { data: updated, error: updateError } = await supabase
        .from('store_config')
        .update({
          ...(typeof store_open !== 'undefined' && { store_open }),
          ...(open_time && { open_time }),
          ...(close_time && { close_time }),
          ...(open_days && { open_days }),
          ...(max_per_cake && { max_per_cake }),
          updated_at: new Date().toISOString(),
        })
        .eq('id', config.id)
        .select()
        .single();

      if (updateError) throw updateError;
      return successResponse(updated);
    } catch (error) {
      return errorResponse('Failed to update store config', 500, String(error));
    }
  }

  return errorResponse('Method not allowed', 405);
}

// ==================== CAKE MANAGEMENT ENDPOINTS ====================

async function handleCakes(supabase: any, method: string, data?: any, cakeId?: string) {
  if (method === 'GET') {
    try {
      let query = supabase.from('cakes').select('*');

      if (cakeId) {
        query = query.eq('id', cakeId).single();
      }

      const { data: cakes, error } = await query;
      if (error) throw error;

      return successResponse(cakes || []);
    } catch (error) {
      return errorResponse('Failed to fetch cakes', 500, String(error));
    }
  }

  if (method === 'POST') {
    try {
      const {
        name_ar,
        name_en,
        description,
        base_price,
        category_id,
        image,
        image1,
        image2,
        image3,
        video_url,
        max_quantity,
        available,
      } = data;

      // Validate required fields
      if (!name_ar || !name_en) return errorResponse('name_ar and name_en are required');
      if (!base_price || base_price < 0) return errorResponse('base_price must be a positive number');

      const { data: newCake, error } = await supabase
        .from('cakes')
        .insert([{
          name_ar,
          name_en,
          description,
          base_price: parseFloat(base_price),
          category_id,
          image,
          image1,
          image2,
          image3,
          video_url,
          max_quantity: max_quantity || 6,
          available: available ?? true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      return successResponse(newCake, 201);
    } catch (error) {
      return errorResponse('Failed to create cake', 500, String(error));
    }
  }

  if (method === 'PUT' && cakeId) {
    try {
      const {
        name_ar,
        name_en,
        description,
        base_price,
        category_id,
        image,
        image1,
        image2,
        image3,
        video_url,
        max_quantity,
        available,
      } = data;

      const updateData: any = {};
      if (name_ar) updateData.name_ar = name_ar;
      if (name_en) updateData.name_en = name_en;
      if (description !== undefined) updateData.description = description;
      if (base_price !== undefined) updateData.base_price = parseFloat(base_price);
      if (category_id !== undefined) updateData.category_id = category_id;
      if (image !== undefined) updateData.image = image;
      if (image1 !== undefined) updateData.image1 = image1;
      if (image2 !== undefined) updateData.image2 = image2;
      if (image3 !== undefined) updateData.image3 = image3;
      if (video_url !== undefined) updateData.video_url = video_url;
      if (max_quantity !== undefined) updateData.max_quantity = max_quantity;
      if (available !== undefined) updateData.available = available;

      updateData.updated_at = new Date().toISOString();

      const { data: updated, error } = await supabase
        .from('cakes')
        .update(updateData)
        .eq('id', cakeId)
        .select()
        .single();

      if (error) throw error;
      return successResponse(updated);
    } catch (error) {
      return errorResponse('Failed to update cake', 500, String(error));
    }
  }

  if (method === 'DELETE' && cakeId) {
    try {
      const { error } = await supabase.from('cakes').delete().eq('id', cakeId);
      if (error) throw error;

      return successResponse({ message: 'Cake deleted successfully' });
    } catch (error) {
      return errorResponse('Failed to delete cake', 500, String(error));
    }
  }

  return errorResponse('Method not allowed', 405);
}

// ==================== CAKE BOOKINGS ENDPOINTS ====================

async function handleBookings(
  supabase: any,
  method: string,
  data?: any,
  cakeId?: string,
  bookingId?: string
) {
  if (method === 'GET') {
    try {
      if (cakeId) {
        // Get bookings for a specific cake with available quantity calculation
        const { data: bookings, error: bookingsError } = await supabase
          .from('cake_reservations')
          .select('*, cakes(id, name_ar, name_en, base_price, max_quantity)')
          .eq('cake_id', cakeId)
          .order('created_at', { ascending: false });

        if (bookingsError) throw bookingsError;

        // Calculate available quantity
        const cake = bookings?.[0]?.cakes;
        if (cake) {
          const confirmedAndPending = bookings?.reduce((sum: number, b: any) => {
            return b.status === 'Confirmed' || b.status === 'Pending' ? sum + b.quantity : sum;
          }, 0) || 0;

          const available = cake.max_quantity - confirmedAndPending;

          return successResponse({
            cake,
            available_quantity: Math.max(0, available),
            total_bookings: bookings?.length || 0,
            bookings: bookings || [],
          });
        }

        return successResponse({ bookings: bookings || [] });
      }

      // Get all bookings
      const { data: allBookings, error } = await supabase
        .from('cake_reservations')
        .select('*, cakes(id, name_ar, name_en, base_price, max_quantity)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return successResponse(allBookings || []);
    } catch (error) {
      return errorResponse('Failed to fetch bookings', 500, String(error));
    }
  }

  if (method === 'PUT' && bookingId) {
    try {
      const { status } = data;

      if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
        return errorResponse('Invalid booking status');
      }

      const { data: updated, error } = await supabase
        .from('cake_reservations')
        .update({
          status,
          confirmed_at: status === 'Confirmed' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', bookingId)
        .select()
        .single();

      if (error) throw error;
      return successResponse(updated);
    } catch (error) {
      return errorResponse('Failed to update booking', 500, String(error));
    }
  }

  return errorResponse('Method not allowed', 405);
}

// ==================== ADMIN MANAGEMENT ENDPOINTS ====================

async function handleAdmins(supabase: any, method: string, data?: any, adminId?: string) {
  if (method === 'GET') {
    try {
      let query = supabase
        .from('user_profiles')
        .select('id, email, full_name, phone, role, is_active, created_at, updated_at')
        .eq('role', 'admin');

      if (adminId) {
        query = query.eq('id', adminId).single();
      }

      const { data: admins, error } = await query;
      if (error) throw error;

      return successResponse(admins || []);
    } catch (error) {
      return errorResponse('Failed to fetch admins', 500, String(error));
    }
  }

  if (method === 'POST') {
    try {
      const { email, full_name, password, phone } = data;

      if (!email || !password) {
        return errorResponse('email and password are required');
      }

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          role: 'admin',
        },
      });

      if (authError) {
        return errorResponse('Failed to create admin user', 400, authError.message);
      }

      // User profile will be auto-created via trigger
      return successResponse(
        {
          id: authData.user.id,
          email: authData.user.email,
          full_name,
          phone,
          role: 'admin',
          is_active: true,
        },
        201
      );
    } catch (error) {
      return errorResponse('Failed to create admin', 500, String(error));
    }
  }

  if (method === 'PUT' && adminId) {
    try {
      const { email, full_name, phone, is_active } = data;

      // Check if trying to change email
      if (email) {
        // Would need admin.updateUserById which has limitations
        // For now, just update profile
        console.warn('Email changes should be handled via Supabase admin UI');
      }

      const updateData: any = {};
      if (full_name !== undefined) updateData.full_name = full_name;
      if (phone !== undefined) updateData.phone = phone;
      if (is_active !== undefined) updateData.is_active = is_active;

      updateData.updated_at = new Date().toISOString();

      const { data: updated, error } = await supabase
        .from('user_profiles')
        .update(updateData)
        .eq('id', adminId)
        .eq('role', 'admin')
        .select()
        .single();

      if (error) throw error;
      return successResponse(updated);
    } catch (error) {
      return errorResponse('Failed to update admin', 500, String(error));
    }
  }

  if (method === 'DELETE' && adminId) {
    try {
      // Delete auth user
      const deleteError = await supabase.auth.admin.deleteUser(adminId);

      if (deleteError) {
        return errorResponse('Failed to delete admin', 500, deleteError);
      }

      return successResponse({ message: 'Admin deleted successfully' });
    } catch (error) {
      return errorResponse('Failed to delete admin', 500, String(error));
    }
  }

  return errorResponse('Method not allowed', 405);
}

// ==================== MAIN HANDLER ====================

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    // Validate Supabase config
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return errorResponse('Missing Supabase configuration', 500);
    }

    // Parse request
    const url = new URL(req.url);
    const pathname = url.pathname;

    // Verify admin authentication for all endpoints except public info
    const authHeader = req.headers.get('authorization');
    const { userId, isAdmin, error: authError } = await verifyAdminAuth(
      initSupabase(),
      authHeader
    );

    if (!isAdmin) {
      return errorResponse(
        authError || 'Admin authentication required',
        401
      );
    }

    const supabase = initSupabase();

    // Route handling
    if (pathname.includes('/store-config')) {
      const method = req.method;
      const body = method !== 'GET' ? await req.json() : undefined;
      return handleStoreConfig(supabase, method, body);
    }

    if (pathname.includes('/cakes')) {
      const method = req.method;
      const body = method !== 'GET' ? await req.json() : undefined;
      const cakeId = url.searchParams.get('id');
      return handleCakes(supabase, method, body, cakeId);
    }

    if (pathname.includes('/bookings')) {
      const method = req.method;
      const body = method !== 'GET' ? await req.json() : undefined;
      const cakeId = url.searchParams.get('cake_id');
      const bookingId = url.searchParams.get('id');
      return handleBookings(supabase, method, body, cakeId, bookingId);
    }

    if (pathname.includes('/admins')) {
      const method = req.method;
      const body = method !== 'GET' ? await req.json() : undefined;
      const adminId = url.searchParams.get('id');
      return handleAdmins(supabase, method, body, adminId);
    }

    return errorResponse('Endpoint not found', 404);
  } catch (error) {
    console.error('Unhandled error:', error);
    return errorResponse('Internal server error', 500, String(error));
  }
});
