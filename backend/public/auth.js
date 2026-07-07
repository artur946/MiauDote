const API = "/api/auth";

async function login(e) {
	e.preventDefault();
	const email = document.getElementById("email").value;
	const senha = document.getElementById("senha").value;

	const r = await fetch(`${API}/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, senha })
	});

	const d = await r.json();
	if (r.ok) {
		// salva token, mostra alerta de sucesso e redireciona
		localStorage.setItem("token", d.token);
		alert('logado com sucesso');
		window.location.href = "pets.html";
	} else {
		alert(d.message || "Erro no login");
	}
}

async function cadastro(e) {
	e.preventDefault();

	const payload = {
		nome: document.getElementById("nome").value,
		sobrenome: document.getElementById("sobrenome")?.value || '',
		telefone: document.getElementById("telefone")?.value || '',
		email: document.getElementById("email").value,
		senha: document.getElementById("senha").value
	};

	const confirmSenha = document.getElementById("confirmSenha")?.value || '';
	if (confirmSenha && payload.senha !== confirmSenha) {
		alert('As senhas não conferem.');
		return;
	}

	const r = await fetch(`${API}/cadastro`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload)
	});

	const d = await r.json();
	if (r.ok) {
		// Mostrar mensagem de sucesso antes de redirecionar
		alert('cadastro realizado com sucesso');
		localStorage.setItem("token", d.token);
		window.location.href = "login.html";
	} else {
		alert(d.message || "Erro no cadastro");
	}
}
