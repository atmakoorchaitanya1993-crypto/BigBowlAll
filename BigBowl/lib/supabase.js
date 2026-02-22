import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://btlvlarksqdbogbxtiuc.supabase.co'
const supabaseAnonKey = 'sb_publishable_Rm1Uxh1Q35FiWzVwdR3Gww_FatKNbb1'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
