

const SUPABASE_URL = "https://vnfcnwcpextftotvsbvh.supabase.co";

const SUPABASE_KEY = "YOUR_EXISTING_PUBLISHABLE_KEY";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
