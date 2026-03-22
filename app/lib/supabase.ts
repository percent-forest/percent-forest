import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://crucwcneqyzrcugkofwv.supabase.co";
const supabaseAnonKey = "sb_publishable_e4wjkTD_1JLL96zLG70EvQ_7Xxld8o-";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);