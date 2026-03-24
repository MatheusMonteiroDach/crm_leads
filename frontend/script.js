let token = null;
let userRole = null;
let userName = null;
let leads = [];
let chart = null;

const API = {
  baseURL: "http://localhost:3000",

  async login(email, password) {
    const res = await fetch(`${this.baseURL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message);
    }

    token = data.token;
    userRole = data.role;
    userName = data.name;

    localStorage.setItem("token", token);

    return data;
  },

  async fetchLeads() {
    const res = await fetch(`${this.baseURL}/leads`, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    leads = await res.json();
    UI.render();
  },

  async addLead(lead) {
    const res = await fetch(`${this.baseURL}/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(lead)
    });

    const data = await res.json();
    leads.push(data);
    UI.render();
  },

  async updateLeadStatus(id, status) {
    await fetch(`${this.baseURL}/leads/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const lead = leads.find(l => l.id === id);
    if (lead) lead.status = status;
    UI.render();
  },

  async removeLead(id) {
    await fetch(`${this.baseURL}/leads/${id}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    leads = leads.filter(l => l.id !== id);
    UI.render();
  },

  async createUser(user) {
    const res = await fetch(`${this.baseURL}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(user)
    });

    const data = await res.json();
    return data;
  }
};

// ==========================
// LOGIN
// ==========================
async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    return alert("Preencha todos os campos!");
  }

  try {
    await API.login(email, password);

    document.getElementById("loginSection").style.display = "none";
    document.getElementById("dashboardSection").style.display = "block";

    if (userRole === "master") {
      document.getElementById("userRegisterSection").style.display = "block";
    }

    await API.fetchLeads();

    alert("Login realizado!");
  } catch (err) {
    alert(err.message);
  }
}

// ==========================
// CADASTRO DE USUÁRIO
// ==========================
async function createUser() {
  const name = document.getElementById("regName").value;
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;
  const role = document.getElementById("regRole").value;

  if (!name || !email || !password) {
    return alert("Preencha todos os campos!");
  }

  try {
    const data = await API.createUser({ name, email, password, role });

    if (data.message) return alert(data.message);

    alert("Usuário criado com sucesso!");
  } catch (err) {
    alert("Erro ao cadastrar");
  }
}