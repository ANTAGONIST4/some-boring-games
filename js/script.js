// ===================================
// SOME BORING GAMES
// SISTEMA PRINCIPAL
// ===================================

const PLATFORM = {
    name: "Some Boring Games",
    version: "1.0.0",
    language: "pt-BR"
};

// ===================================
// INICIALIZAÇÃO
// ===================================

document.addEventListener("DOMContentLoaded", async () => {

    console.log(`${PLATFORM.name} iniciado!`);

    // Testar conexão com Supabase

    const { data, error } = await db
        .from("games")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Erro na conexão:", error.message);
        return;
    }

    console.log("Supabase conectado com sucesso!");
});