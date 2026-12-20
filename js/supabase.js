// ===================================
// SOME BORING GAMES
// CONEXÃO COM SUPABASE
// ===================================

const SUPABASE_URL = "https://fplzrvirsskkbxmlwemt.supabase.co";

const SUPABASE_KEY = "sb_publishable_v2v69L01NSUyP0e-1YzJCQ_8eQZ9lK8";

// Criar conexão

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("Supabase conectado!");