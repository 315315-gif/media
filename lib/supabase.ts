import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yzqyluyuubaonqnengzh.supabase.co';
const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cXlsdXl1dWJhb25xbmVuZ3poIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA4MTAxMTAsImV4cCI6MjA4NjM4NjExMH0.b-brIR_tj9a2VptBru2ob-xIWvEaz13Em6T19ZjKMWY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
