import { createClient } from "@supabase/supabase-js";

// SUPABASE_SERVICE_ROLE_KEY dipakai (bukan anon key) karena ini jalan di
// backend (server-side), butuh akses penuh untuk upload file tanpa terikat
// aturan Row Level Security seperti kalau dipakai dari browser.
const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;


export const supabase = createClient(supabaseUrl, supabaseServiceKey);

export const PDF_BUCKET = "function-sheets";