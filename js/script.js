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
// ELEMENTOS
// ===================================

const authSection = document.getElementById("auth-section");
const userSection = document.getElementById("user-section");

const loginContainer = document.getElementById("login-container");
const registerContainer = document.getElementById("register-container");
const recoveryContainer = document.getElementById("recovery-container");
const newPasswordContainer = document.getElementById("new-password-container");

const authMessage = document.getElementById("auth-message");

// ===================================
// MENSAGENS
// ===================================

function showMessage(message) {
    authMessage.textContent = message;
}

function clearMessage() {
    authMessage.textContent = "";
}

// ===================================
// NAVEGAÇÃO ENTRE TELAS
// ===================================

function showAuthScreen(screen) {
    loginContainer.hidden = screen !== "login";
    registerContainer.hidden = screen !== "register";
    recoveryContainer.hidden = screen !== "recovery";
    newPasswordContainer.hidden = screen !== "new-password";

    clearMessage();
}

document.getElementById("show-register").addEventListener("click", () => {
    showAuthScreen("register");
});

document.getElementById("show-login").addEventListener("click", () => {
    showAuthScreen("login");
});

document.getElementById("show-recovery").addEventListener("click", () => {
    showAuthScreen("recovery");
});

document.getElementById("recovery-back").addEventListener("click", () => {
    showAuthScreen("login");
});

// ===================================
// MOSTRAR USUÁRIO LOGADO
// ===================================

async function showUser(user) {
    authSection.hidden = true;
    userSection.hidden = false;

    const { data, error } = await db
        .from("profiles")
        .select("username, display_name")
        .eq("id", user.id)
        .single();

    if (error) {
        console.error("Erro ao carregar perfil:", error.message);
        document.getElementById("user-display-name").textContent =
            user.email;
        return;
    }

    document.getElementById("user-display-name").textContent =
        `Olá, ${data.display_name}! (@${data.username})`;
}

// ===================================
// MOSTRAR LOGIN
// ===================================

function showLogin() {
    userSection.hidden = true;
    authSection.hidden = false;

    showAuthScreen("login");
}

// ===================================
// CADASTRO
// ===================================

document.getElementById("register-form").addEventListener("submit", async (event) => {

    event.preventDefault();
    clearMessage();

    const username = document
        .getElementById("register-username")
        .value.trim()
        .toLowerCase();

    const email = document
        .getElementById("register-email")
        .value.trim();

    const password = document
        .getElementById("register-password")
        .value;

    const confirmPassword = document
        .getElementById("register-confirm-password")
        .value;

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
        showMessage("Use de 3 a 20 caracteres: letras, números ou _.");
        return;
    }

    if (password.length < 8) {
        showMessage("A senha precisa ter pelo menos 8 caracteres.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("As senhas não são iguais.");
        return;
    }

    const button = event.submitter;
    button.disabled = true;
    button.textContent = "Criando conta...";

    const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
            data: {
                username: username
            }
        }
    });

    button.disabled = false;
    button.textContent = "Cadastrar";

    if (error) {
        console.error(error);

        if (
            error.message.toLowerCase().includes("duplicate") ||
            error.message.toLowerCase().includes("unique")
        ) {
            showMessage("Esse nome de usuário já está em uso.");
        } else {
            showMessage("Não foi possível criar a conta. Verifique os dados.");
        }

        return;
    }

    if (data.user && data.user.identities?.length === 0) {
        showMessage("Não foi possível criar a conta. Verifique os dados ou tente entrar.");
        return;
    }

    document.getElementById("register-form").reset();

    if (data.session) {
        await showUser(data.user);
    } else {
        showMessage("Cadastro realizado! Verifique seu e-mail para confirmar a conta.");
        showAuthScreen("login");
    }

});

// ===================================
// LOGIN
// ===================================

document.getElementById("login-form").addEventListener("submit", async (event) => {

    event.preventDefault();
    clearMessage();

    const email = document
        .getElementById("login-email")
        .value.trim();

    const password = document
        .getElementById("login-password")
        .value;

    const button = event.submitter;
    button.disabled = true;
    button.textContent = "Entrando...";

    const { data, error } = await db.auth.signInWithPassword({
        email,
        password
    });

    button.disabled = false;
    button.textContent = "Entrar";

    if (error) {
        showMessage("E-mail ou senha incorretos.");
        return;
    }

    document.getElementById("login-form").reset();

    await showUser(data.user);

});

// ===================================
// RECUPERAÇÃO DE SENHA
// ===================================

document.getElementById("recovery-form").addEventListener("submit", async (event) => {

    event.preventDefault();
    clearMessage();

    const email = document
        .getElementById("recovery-email")
        .value.trim();

    const button = event.submitter;
    button.disabled = true;
    button.textContent = "Enviando...";

    const { error } = await db.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin
    });

    button.disabled = false;
    button.textContent = "Enviar link de recuperação";

    if (error) {
        showMessage("Não foi possível enviar o e-mail. Tente novamente.");
        return;
    }

    showMessage("Se houver uma conta cadastrada com esse e-mail, você receberá um link de recuperação.");

});

// ===================================
// DETECTAR RECUPERAÇÃO DE SENHA
// ===================================

db.auth.onAuthStateChange((event, session) => {

    if (event === "PASSWORD_RECOVERY") {
        authSection.hidden = false;
        userSection.hidden = true;

        showAuthScreen("new-password");

    }

});

// ===================================
// SALVAR NOVA SENHA
// ===================================

document.getElementById("new-password-form").addEventListener("submit", async (event) => {

    event.preventDefault();
    clearMessage();

    const password = document
        .getElementById("new-password")
        .value;

    const confirmPassword = document
        .getElementById("confirm-new-password")
        .value;

    if (password.length < 8) {
        showMessage("A senha precisa ter pelo menos 8 caracteres.");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("As senhas não são iguais.");
        return;
    }

    const button = event.submitter;
    button.disabled = true;
    button.textContent = "Salvando...";

    const { error } = await db.auth.updateUser({
        password: password
    });

    button.disabled = false;
    button.textContent = "Salvar nova senha";

    if (error) {
        showMessage("Não foi possível atualizar a senha. Solicite um novo link.");
        return;
    }

    document.getElementById("new-password-form").reset();

    showMessage("Senha atualizada com sucesso! Você já pode entrar.");

    setTimeout(() => {
        showLogin();
    }, 2500);

});

// ===================================
// SAIR DA CONTA
// ===================================

document.getElementById("logout-button").addEventListener("click", async () => {

    const { error } = await db.auth.signOut();

    if (error) {
        console.error("Erro ao sair:", error.message);
        return;
    }

    showLogin();

});

// ===================================
// INICIALIZAÇÃO
// ===================================

document.addEventListener("DOMContentLoaded", async () => {

    console.log(`${PLATFORM.name} iniciado!`);

    const { data, error } = await db
        .from("games")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Erro na conexão:", error.message);
    } else {
        console.log("Supabase conectado com sucesso!");
    }

    const { data: sessionData } = await db.auth.getSession();

    if (sessionData.session) {
        await showUser(sessionData.session.user);
    } else {
        showLogin();
    }

});