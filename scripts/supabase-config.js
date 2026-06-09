// 1. Importamos el cliente de Supabase desde la CDN oficial
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

// 2. Tus credenciales de Supabase (Pega aquí las tuyas reales)
const supabaseUrl = 'https://xiunmigwhiiohtazofpu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhpdW5taWd3aGlpb2h0YXpvZnB1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MjA2ODcsImV4cCI6MjA5NTA5NjY4N30.ZeyTH8R-kErXtX3EzmAp9uCVY76s5hduunh4iMzqjiQ';

// 3. Inicializamos el cliente y lo exportamos para que otros archivos lo usen
export const supabase = createClient(supabaseUrl, supabaseKey)
