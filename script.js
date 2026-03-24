// ==============================
// 📦 ESTADO
// ==============================
let token = null;
let leads = [];

// ==============================
// ⚙️ API SERVICE
// ==============================
const API = {
  baseURL: "http://localhost:3000",

  async login(email, password) {
    try {
      const res = await fetch(`${this.baseURL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        token = data.token; // salvar token
        await Controller.fetchLeads();
      } else {
        alert(data.message || "Erro ao logar");
      }
    } catch (err) {
      console.error(err);
      alert("Erro na conexão com o servidor");
    }
  },

  async fetchLeads() {
    try {
      const res = await fetch(`${this.baseURL}/leads`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      leads = data;
      UI.render();
    } catch (err) {
      console.error(err);
    }
  },

  async addLead(lead) {
    try {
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
    } catch (err) {
      console.error(err);
    }
  },

  async updateLeadStatus(id, status) {
    try {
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
    } catch (err) {
      console.error(err);
    }
  },

  async removeLead(id) {
    try {
      await fetch(`${this.baseURL}/leads/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      leads = leads.filter(l => l.id !== id);
      UI.render();
    } catch (err) {
      console.error(err);
    }
  }
};

// ==============================
// 🎨 UI
// ==============================
const UI = {
  render() {
    const list = document.getElementById("leadList");
    const searchInput = document.getElementById("search");
    const filterSelect = document.getElementById("filterStatus");

    if (!list || !searchInput || !filterSelect) return;

    const search = searchInput.value.toLowerCase();
    const filter = filterSelect.value;

    list.innerHTML = "";

    const filtered = leads.filter(l => {
      const matchesSearch = l.name.toLowerCase().includes(search);
      const matchesFilter = filter === "Todos" || l.status === filter;
      return matchesSearch && matchesFilter;
    });

    filtered.forEach((lead) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${lead.name}</strong> - ${lead.email}
        <br><br>
        Status:
        <select onchange="Controller.updateStatus(${lead.id}, this.value)">
          <option ${lead.status === "Novo" ? "selected" : ""}>Novo</option>
          <option ${lead.status === "Contato" ? "selected" : ""}>Contato</option>
          <option ${lead.status === "Fechado" ? "selected" : ""}>Fechado</option>
        </select>
        <br><br>
        <button onclick="Controller.remove(${lead.id})">Remover</button>
      `;
      list.appendChild(li);
    });

    UI.updateMetrics(filtered);
    UI.updateChart(filtered);
  },

  updateMetrics(filtered) {
    const total = filtered.length;
    const newLeads = filtered.filter(l => l.status === "Novo").length;
    const contactLeads = filtered.filter(l => l.status === "Contato").length;
    const converted = filtered.filter(l => l.status === "Fechado").length;

    const conversionRate = total > 0 ? ((converted / total) * 100).toFixed(1) : 0;
    const progressRate = newLeads > 0 ? ((contactLeads / newLeads) * 100).toFixed(1) : 0;

    document.getElementById("totalLeads").innerText = total;
    document.getElementById("newLeads").innerText = newLeads;
    document.getElementById("contactLeads").innerText = contactLeads;
    document.getElementById("convertedLeads").innerText = converted;
    document.getElementById("conversionRate").innerText = conversionRate + "%";
    document.getElementById("progressRate").innerText = progressRate + "%";
  },

  updateChart(filtered) {
    const ctxCanvas = document.getElementById("leadsChart");
    if (!ctxCanvas) return;
    const ctx = ctxCanvas.getContext("2d");

    const newLeads = filtered.filter(l => l.status === "Novo").length;
    const contactLeads = filtered.filter(l => l.status === "Contato").length;
    const converted = filtered.filter(l => l.status === "Fechado").length;

    if (window.chart) window.chart.destroy();

    window.chart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Novos", "Contato", "Fechados"],
        datasets: [{
          data: [newLeads, contactLeads, converted],
          backgroundColor: ["#3b82f6", "#facc15", "#22c55e"],
          borderWidth: 0
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  },

  clearForm() {
    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
  }
};

// ==============================
// 🎮 CONTROLLER
// ==============================
const Controller = {
  async addLead() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const status = document.getElementById("status").value;

    if (!name || !email) return alert("Preencha todos os campos!");

    await API.addLead({ name, email, status });
    UI.clearForm();
  },

  async updateStatus(id, status) {
    await API.updateLeadStatus(id, status);
  },

  async remove(id) {
    if (confirm("Remover este lead?")) await API.removeLead(id);
  }
};

// ==============================
// 🚀 INIT
// ==============================
window.onload = async () => {
  // opcional: login automático
  // await API.login("admin@crm.com", "123456");
};