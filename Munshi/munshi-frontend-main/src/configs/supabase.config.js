import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "../env.exports";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
