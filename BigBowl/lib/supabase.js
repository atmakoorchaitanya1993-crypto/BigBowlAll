import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://btlvlarksqdbogbxtiuc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0bHZsYXJrc3FkYm9nYnh0aXVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1ODM4NTEsImV4cCI6MjA4NzE1OTg1MX0.U-alJU53oBt9F6rmAeW1_HgZ4wHeyAivQwmlgbgqaiw'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
