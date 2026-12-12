import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://msccdvbsoezispviuohs.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_xHftt7yiWiMgLGt8Ukj5Og_pAzLCgsm';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null;

/**
 * Checks whether Supabase is reachable and whether GRAMSETU tables exist.
 */
export async function checkSupabaseTables() {
  if (!supabase) return { connected: false, tablesReady: false, reason: 'Missing env vars' };
  try {
    const { error } = await supabase.from('products').select('id').limit(1);
    if (error) {
      return {
        connected: true,
        tablesReady: false,
        reason: error.message,
      };
    }
    return { connected: true, tablesReady: true, reason: 'Connected' };
  } catch (err) {
    return { connected: false, tablesReady: false, reason: err.message };
  }
}

export async function fetchTable(table) {
  if (!supabase) return null;
  const { data, error } = await supabase.from(table).select('*');
  if (error || !data || data.length === 0) return null;
  return data;
}

export async function upsertRow(table, row) {
  if (!supabase) return { error: null };
  try {
    const { error } = await supabase.from(table).upsert(row, { onConflict: 'id' });
    if (error) console.error(`[Supabase upsert ${table}]`, error.message);
    return { error };
  } catch (err) {
    console.error(`[Supabase upsert ${table}]`, err.message);
    return { error: err };
  }
}

export async function updateRowStatus(table, id, status) {
  if (!supabase) return { error: null };
  try {
    const { error } = await supabase.from(table).update({ status }).eq('id', id);
    if (error) console.error(`[Supabase update ${table} status]`, error.message);
    return { error };
  } catch (err) {
    console.error(`[Supabase update ${table} status]`, err.message);
    return { error: err };
  }
}

export async function upsertRows(table, rows) {
  if (!supabase || !rows || rows.length === 0) return { error: null };
  try {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: 'id' });
    if (error) console.error(`[Supabase upsertRows ${table}]`, error.message);
    return { error };
  } catch (err) {
    console.error(`[Supabase upsertRows ${table}]`, err.message);
    return { error: err };
  }
}

export async function deleteRow(table, id) {
  if (!supabase) return;
  try {
    await supabase.from(table).delete().eq('id', id);
  } catch {
    // Graceful fallback
  }
}

/**
 * Uploads a product image directly to Supabase Storage bucket `product-images`.
 * Falls back to a local Data URL if the bucket hasn't been created yet.
 */
export async function uploadProductImage(file) {
  if (!file) return { url: '', storageUploaded: false };

  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  if (supabase) {
    try {
      const { error } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: true });

      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
        if (data?.publicUrl) {
          return { url: data.publicUrl, storageUploaded: true };
        }
      }
    } catch {
      // Fallback below
    }
  }

  // Fallback to Data URL if Storage bucket isn't ready
  const dataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

  return { url: dataUrl, storageUploaded: false };
}

/**
 * Supabase Auth Helpers (Email/Password + Google OAuth)
 */
export async function signInWithEmail(email, password) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  return await supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithEmail({
  email,
  password,
  fullName,
  phone = '',
  role = 'buyer',
  entityType = 'Individual',
  sellingCategories = [],
  shopName = '',
  village = '',
  block = '',
  district = '',
  state = 'Odisha',
}) {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  const res = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone, role, shop_name: shopName, entity_type: entityType },
    },
  });

  if (res.data?.user && !res.error) {
    const profile = {
      id: res.data.user.id,
      email,
      fullName: fullName || email.split('@')[0],
      phone,
      role,
      entityType,
      sellingCategories,
      shopName,
      village,
      block,
      district,
      state,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    await upsertRow('profiles', profile);
    return { ...res, profile };
  }
  return res;
}

export async function signInWithGoogle(intendedRole = 'buyer', redirectPath = '/') {
  if (!supabase) return { error: { message: 'Supabase not configured' } };
  try {
    localStorage.setItem('gs_pending_oauth_role', intendedRole);
  } catch {
    // ignore
  }
  return await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${redirectPath}`,
    },
  });
}

export async function fetchOrCreateProfile(user, fallbackRole = 'buyer') {
  if (!supabase || !user) return null;
  try {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) return data;

    const meta = user.user_metadata || {};
    const pendingRole = localStorage.getItem('gs_pending_oauth_role');
    const resolvedRole = meta.role || pendingRole || fallbackRole;
    localStorage.removeItem('gs_pending_oauth_role');

    const newProfile = {
      id: user.id,
      email: user.email || '',
      fullName: meta.full_name || meta.name || user.email?.split('@')[0] || 'User',
      phone: meta.phone || '',
      role: resolvedRole,
      shopName: meta.shop_name || '',
      village: '',
      district: '',
      state: 'Odisha',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    await upsertRow('profiles', newProfile);
    return newProfile;
  } catch {
    return {
      id: user.id,
      email: user.email || '',
      fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
      role: user.user_metadata?.role || fallbackRole,
    };
  }
}

export async function signOutUser() {
  if (!supabase) return;
  await supabase.auth.signOut();
}
