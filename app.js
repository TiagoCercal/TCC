
    // ------------------ DADOS SIMPLES / MOCK + LOCALSTORAGE ------------------
    const STORAGE_KEY = "sistema-entregas";

    const initialData = {
      clientes: [
        {
          id: 1,
          nome: "Empresa Alfa Logística",
          cpf: "00.000.000/0001-00",
          telefone: "(11) 4000-0001",
          email: "contato@alfa.com.br",
          endereco: "Av. Paulista, 1000",
          cidade: "São Paulo",
          estado: "SP",
        },
        {
          id: 2,
          nome: "João da Silva",
          cpf: "123.456.789-00",
          telefone: "(11) 98888-0001",
          email: "joao.silva@example.com",
          endereco: "Rua Um, 123",
          cidade: "Guarulhos",
          estado: "SP",
        },
      ],
      entregadores: [
        {
          id: 1,
          nome: "Carlos Pereira",
          cpf: "111.222.333-44",
          telefone: "(11) 97777-1111",
          veiculo: "Moto",
          placa: "ABC-1234",
          status: "Ativo",
        },
        {
          id: 2,
          nome: "Fernanda Lima",
          cpf: "555.666.777-88",
          telefone: "(11) 96666-2222",
          veiculo: "Carro",
          placa: "XYZ-5678",
          status: "Ativo",
        },
      ],
      encomendas: [
        {
          id: 1,
          codigo: "E-0001",
          descricao: "Documentos jurídicos",
          peso: 1.2,
          idCliente: 1,
          idEntregador: 1,
          dataPrevista: "2024-08-10",
          dataEntrega: "2024-08-09",
          status: "Entregue",
          recebedor: "Ana Paula",
          observacoes: "Entregue na recepção",
        },
        {
          id: 2,
          codigo: "E-0002",
          descricao: "Caixa de equipamentos",
          peso: 8.5,
          idCliente: 2,
          idEntregador: 2,
          dataPrevista: "2024-08-12",
          dataEntrega: "",
          status: "Em Transporte",
          recebedor: "",
          observacoes: "",
        },
        {
          id: 3,
          codigo: "E-0003",
          descricao: "Peças automotivas",
          peso: 4.2,
          idCliente: 1,
          idEntregador: 1,
          dataPrevista: "2024-08-15",
          dataEntrega: "",
          status: "Pendente",
          recebedor: "",
          observacoes: "",
        },
        {
          id: 4,
          codigo: "E-0004",
          descricao: "Caixa devolvida",
          peso: 2,
          idCliente: 2,
          idEntregador: 2,
          dataPrevista: "2024-08-05",
          dataEntrega: "",
          status: "Cancelada",
          recebedor: "",
          observacoes: "Cliente cancelou o pedido",
        },
      ],
      seq: { clientes: 3, entregadores: 3, encomendas: 5 },
    };

    function loadData() {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return structuredClone(initialData);
        }
      }
      return structuredClone(initialData);
    }

    function saveData() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    let db = loadData();

    // ------------------ UTILITÁRIOS ------------------
    const toastContainer = document.getElementById("toast-container");

    function showToast(type, title, message) {
      const div = document.createElement("div");
      div.className = `toast toast-${type}`;
      div.innerHTML = `
        <i class="fa-solid ${
          type === "success"
            ? "fa-circle-check"
            : type === "error"
            ? "fa-circle-xmark"
            : "fa-circle-exclamation"
        }"></i>
        <div class="toast-body">
          <div class="toast-title">${title}</div>
          <div class="toast-message">${message}</div>
        </div>
      `;
      toastContainer.appendChild(div);
      setTimeout(() => {
        div.style.opacity = 0;
        setTimeout(() => div.remove(), 200);
      }, 3500);
    }

    function formatDateISOToBR(dateStr) {
      if (!dateStr) return "";
      const [y, m, d] = dateStr.split("-");
      if (!y || !m || !d) return dateStr;
      return `${d}/${m}/${y}`;
    }

    function statusClass(status) {
      if (status === "Pendente") return "status-pendente";
      if (status === "Em Transporte") return "status-em-transporte";
      if (status === "Entregue") return "status-entregue";
      if (status === "Cancelada") return "status-cancelada";
      return "";
    }

    function getClienteNome(id) {
      const c = db.clientes.find((x) => x.id === id);
      return c ? c.nome : "";
    }

    function getEntregadorNome(id) {
      const e = db.entregadores.find((x) => x.id === id);
      return e ? e.nome : "";
    }

    function updateTopbarDate() {
      const el = document.getElementById("topbar-date");
      const now = new Date();
      const options = {
        weekday: "short",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      };
      el.textContent = now.toLocaleDateString("pt-BR", options);
    }

    document.getElementById("year").textContent = new Date().getFullYear();

    // ------------------ LOGIN SIMPLES ------------------
    const loginForm = document.getElementById("login-form");
    const loginPage = document.getElementById("login-page");
    const appDiv = document.getElementById("app");

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const name = email.split("@")[0] || "Administrador";
      document.getElementById("user-name-label").textContent = name;
      loginPage.style.display = "none";
      appDiv.style.display = "block";
      updateTopbarDate();
      renderAll();
      showToast("success", "Bem-vindo", "Login realizado com sucesso.");
    });

    document.getElementById("btn-sair").addEventListener("click", () => {
      appDiv.style.display = "none";
      loginPage.style.display = "flex";
      showToast("warning", "Sessão encerrada", "Você saiu do sistema.");
    });

    // ------------------ NAVEGAÇÃO ENTRE VIEWS ------------------
    const views = ["dashboard", "clientes", "entregadores", "encomendas", "relatorios"];
    const breadcrumb = document.getElementById("breadcrumb-section");

    document.querySelectorAll(".sidebar-item[data-view]").forEach((item) => {
      item.addEventListener("click", () => {
        const view = item.dataset.view;
        if (view === "sair") return;
        document
          .querySelectorAll(".sidebar-item[data-view]")
          .forEach((i) => i.classList.remove("active"));
        item.classList.add("active");

        views.forEach((v) => {
          document.getElementById(`view-${v}`).style.display =
            v === view ? "block" : "none";
        });

        breadcrumb.textContent = view.charAt(0).toUpperCase() + view.slice(1);
      });
    });

    // ------------------ DASHBOARD ------------------
    let statusChart;

    function updateDashboardCards() {
      const totalClientes = db.clientes.length;
      const totalEntregadores = db.entregadores.length;
      const totalEncomendas = db.encomendas.length;
      const totalEntregues = db.encomendas.filter(
        (e) => e.status === "Entregue"
      ).length;

      document.getElementById("card-total-clientes").textContent = totalClientes;
      document.getElementById("card-total-entregadores").textContent =
        totalEntregadores;
      document.getElementById("card-total-encomendas").textContent =
        totalEncomendas;
      document.getElementById("card-total-entregas").textContent = totalEntregues;
    }

    function updateStatusChart() {
      const counts = { Pendente: 0, "Em Transporte": 0, Entregue: 0, Cancelada: 0 };
      db.encomendas.forEach((e) => {
        if (counts[e.status] !== undefined) counts[e.status]++;
      });

      const ctx = document.getElementById("statusChart");
      if (statusChart) statusChart.destroy();

      statusChart = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: Object.keys(counts),
          datasets: [
            {
              data: Object.values(counts),
              backgroundColor: ["#facc15", "#3b82f6", "#22c55e", "#ef4444"],
              borderWidth: 1,
            },
          ],
        },
        options: {
          plugins: {
            legend: { position: "bottom", labels: { boxWidth: 12 } },
          },
          cutout: "65%",
        },
      });
    }

    function updateUltimasEntregas() {
      const tbody = document.getElementById("table-ultimas-entregas");
      tbody.innerHTML = "";
      const entregues = db.encomendas
        .filter((e) => e.status === "Entregue")
        .sort((a, b) => (a.dataEntrega < b.dataEntrega ? 1 : -1))
        .slice(0, 5);

      if (!entregues.length) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="5">Nenhuma entrega realizada.</td>`;
        tbody.appendChild(tr);
        return;
      }

      entregues.forEach((e) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${e.codigo}</td>
          <td>${getClienteNome(e.idCliente) || "-"}</td>
          <td>${getEntregadorNome(e.idEntregador) || "-"}</td>
          <td><span class="status-pill status-entregue">Entregue</span></td>
          <td>${formatDateISOToBR(e.dataEntrega)}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    // ------------------ CLIENTES ------------------
    let pageClientes = 1;
    const pageSize = 6;
    const searchClientesInput = document.getElementById("search-clientes");

    function renderClientes() {
      const term = searchClientesInput.value.toLowerCase();
      let list = db.clientes.filter(
        (c) =>
          c.nome.toLowerCase().includes(term) ||
          (c.cpf && c.cpf.toLowerCase().includes(term))
      );

      const total = list.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (pageClientes > totalPages) pageClientes = totalPages;

      const start = (pageClientes - 1) * pageSize;
      const pageItems = list.slice(start, start + pageSize);

      const tbody = document.getElementById("table-clientes");
      tbody.innerHTML = "";

      if (!pageItems.length) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="7">Nenhum cliente cadastrado.</td>`;
        tbody.appendChild(tr);
      } else {
        pageItems.forEach((c) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${c.id}</td>
            <td>${c.nome}</td>
            <td>${c.cpf || "-"}</td>
            <td>${c.telefone || "-"}</td>
            <td>${c.email || "-"}</td>
            <td>${c.endereco || "-"}${
            c.cidade ? " - " + c.cidade : ""
          }${c.estado ? "/" + c.estado : ""}</td>
            <td>
              <button class="btn-sm icon-only" data-edit-cliente="${c.id}">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="btn-sm icon-only danger" data-delete-cliente="${c.id}">
                <i class="fa-solid fa-trash"></i>
              </button>
              <button class="btn-sm icon-only" data-view-cliente="${c.id}">
                <i class="fa-solid fa-eye"></i>
              </button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      }

      const pag = document.getElementById("pagination-clientes");
      pag.innerHTML = `
        <span>Mostrando ${pageItems.length} de ${total} registros</span>
        <div class="pagination-buttons">
          <button ${pageClientes === 1 ? "disabled" : ""} data-pag-clientes="prev">
            Anterior
          </button>
          <span>Página ${pageClientes}/${totalPages}</span>
          <button ${
            pageClientes === totalPages ? "disabled" : ""
          } data-pag-clientes="next">
            Próxima
          </button>
        </div>
      `;
    }

    document
      .getElementById("pagination-clientes")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-pag-clientes]");
        if (!btn) return;
        const dir = btn.dataset.pagClientes;
        if (dir === "prev" && pageClientes > 1) pageClientes--;
        if (dir === "next") pageClientes++;
        renderClientes();
      });

    searchClientesInput.addEventListener("input", () => {
      pageClientes = 1;
      renderClientes();
    });

    document.getElementById("btn-novo-cliente").addEventListener("click", () => {
      openModalCliente();
    });

    document
      .getElementById("table-clientes")
      .addEventListener("click", (e) => {
        const editBtn = e.target.closest("[data-edit-cliente]");
        const delBtn = e.target.closest("[data-delete-cliente]");
        const viewBtn = e.target.closest("[data-view-cliente]");
        if (editBtn) {
          const id = parseInt(editBtn.dataset.editCliente, 10);
          const c = db.clientes.find((x) => x.id === id);
          if (!c) return;
          openModalCliente(c);
        } else if (delBtn) {
          const id = parseInt(delBtn.dataset.deleteCliente, 10);
          if (confirm("Deseja realmente excluir este cliente?")) {
            db.clientes = db.clientes.filter((x) => x.id !== id);
            saveData();
            renderAll();
            showToast("success", "Excluído", "Cliente removido com sucesso.");
          }
        } else if (viewBtn) {
          const id = parseInt(viewBtn.dataset.viewCliente, 10);
          const c = db.clientes.find((x) => x.id === id);
          if (!c) return;
          openModalCliente(c, true);
        }
      });

    function openModal(idBackdrop) {
      document.getElementById(idBackdrop).style.display = "flex";
    }

    function closeModal(idBackdrop) {
      document.getElementById(idBackdrop).style.display = "none";
    }

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal(btn.dataset.closeModal);
      });
    });

    function openModalCliente(cliente = null, readonly = false) {
      const title = document.getElementById("modal-cliente-titulo");
      const form = document.getElementById("form-cliente");
      form.reset();
      document.getElementById("cliente-id").value = cliente ? cliente.id : "";
      title.textContent = cliente
        ? readonly
          ? "Visualizar Cliente"
          : "Editar Cliente"
        : "Novo Cliente";

      const fields = [
        "nome",
        "cpf",
        "telefone",
        "email",
        "endereco",
        "cidade",
        "estado",
      ];
      fields.forEach((f) => {
        const el = document.getElementById("cliente-" + f);
        el.readOnly = readonly;
        if (cliente) el.value = cliente[f] || "";
        else el.value = "";
      });

      document.getElementById("btn-salvar-cliente").style.display = readonly
        ? "none"
        : "inline-flex";

      openModal("modal-cliente-backdrop");
    }

    document
      .getElementById("btn-salvar-cliente")
      .addEventListener("click", () => {
        const id = parseInt(document.getElementById("cliente-id").value || "0", 10);
        const nome = document.getElementById("cliente-nome").value.trim();
        if (!nome) {
          showToast("error", "Validação", "O campo Nome é obrigatório.");
          return;
        }
        const cliente = {
          id: id || db.seq.clientes++,
          nome,
          cpf: document.getElementById("cliente-cpf").value.trim(),
          telefone: document.getElementById("cliente-telefone").value.trim(),
          email: document.getElementById("cliente-email").value.trim(),
          endereco: document.getElementById("cliente-endereco").value.trim(),
          cidade: document.getElementById("cliente-cidade").value.trim(),
          estado: document.getElementById("cliente-estado").value.trim(),
        };

        const idx = db.clientes.findIndex((c) => c.id === cliente.id);
        if (idx >= 0) db.clientes[idx] = cliente;
        else db.clientes.push(cliente);

        saveData();
        closeModal("modal-cliente-backdrop");
        renderAll();
        showToast("success", "Salvo", "Cliente salvo com sucesso.");
      });

    // ------------------ ENTREGADORES ------------------
    let pageEntregadores = 1;
    const searchEntregadoresInput = document.getElementById("search-entregadores");

    function renderEntregadores() {
      const term = searchEntregadoresInput.value.toLowerCase();
      let list = db.entregadores.filter(
        (c) =>
          c.nome.toLowerCase().includes(term) ||
          (c.cpf && c.cpf.toLowerCase().includes(term))
      );

      const total = list.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (pageEntregadores > totalPages) pageEntregadores = totalPages;

      const start = (pageEntregadores - 1) * pageSize;
      const pageItems = list.slice(start, start + pageSize);

      const tbody = document.getElementById("table-entregadores");
      tbody.innerHTML = "";

      if (!pageItems.length) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="6">Nenhum entregador cadastrado.</td>`;
        tbody.appendChild(tr);
      } else {
        pageItems.forEach((c) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${c.id}</td>
            <td>${c.nome}</td>
            <td>${c.veiculo || "-"}</td>
            <td>${c.telefone || "-"}</td>
            <td>
              <span class="status-pill ${
                c.status === "Ativo" ? "status-entregue" : "status-cancelada"
              }">${c.status}</span>
            </td>
            <td>
              <button class="btn-sm icon-only" data-edit-entregador="${c.id}">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="btn-sm icon-only danger" data-delete-entregador="${c.id}">
                <i class="fa-solid fa-trash"></i>
              </button>
              <button class="btn-sm icon-only" data-view-entregador="${c.id}">
                <i class="fa-solid fa-eye"></i>
              </button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      }

      const pag = document.getElementById("pagination-entregadores");
      pag.innerHTML = `
        <span>Mostrando ${pageItems.length} de ${total} registros</span>
        <div class="pagination-buttons">
          <button ${
            pageEntregadores === 1 ? "disabled" : ""
          } data-pag-entregadores="prev">
            Anterior
          </button>
          <span>Página ${pageEntregadores}/${totalPages}</span>
          <button ${
            pageEntregadores === totalPages ? "disabled" : ""
          } data-pag-entregadores="next">
            Próxima
          </button>
        </div>
      `;
    }

    document
      .getElementById("pagination-entregadores")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-pag-entregadores]");
        if (!btn) return;
        const dir = btn.dataset.pagEntregadores;
        if (dir === "prev" && pageEntregadores > 1) pageEntregadores--;
        if (dir === "next") pageEntregadores++;
        renderEntregadores();
      });

    searchEntregadoresInput.addEventListener("input", () => {
      pageEntregadores = 1;
      renderEntregadores();
    });

    document.getElementById("btn-novo-entregador").addEventListener("click", () => {
      openModalEntregador();
    });

    document
      .getElementById("table-entregadores")
      .addEventListener("click", (e) => {
        const editBtn = e.target.closest("[data-edit-entregador]");
        const delBtn = e.target.closest("[data-delete-entregador]");
        const viewBtn = e.target.closest("[data-view-entregador]");
        if (editBtn) {
          const id = parseInt(editBtn.dataset.editEntregador, 10);
          const c = db.entregadores.find((x) => x.id === id);
          if (!c) return;
          openModalEntregador(c);
        } else if (delBtn) {
          const id = parseInt(delBtn.dataset.deleteEntregador, 10);
          if (confirm("Deseja realmente excluir este entregador?")) {
            db.entregadores = db.entregadores.filter((x) => x.id !== id);
            saveData();
            renderAll();
            showToast("success", "Excluído", "Entregador removido com sucesso.");
          }
        } else if (viewBtn) {
          const id = parseInt(viewBtn.dataset.viewEntregador, 10);
          const c = db.entregadores.find((x) => x.id === id);
          if (!c) return;
          openModalEntregador(c, true);
        }
      });

    function openModalEntregador(entregador = null, readonly = false) {
      const title = document.getElementById("modal-entregador-titulo");
      const form = document.getElementById("form-entregador");
      form.reset();
      document.getElementById("entregador-id").value = entregador
        ? entregador.id
        : "";
      title.textContent = entregador
        ? readonly
          ? "Visualizar Entregador"
          : "Editar Entregador"
        : "Novo Entregador";

      const fields = ["nome", "cpf", "telefone", "veiculo", "placa", "status"];
      fields.forEach((f) => {
        const el = document.getElementById("entregador-" + f);
        el.readOnly = readonly && f !== "status";
        el.disabled = readonly && f === "status";
        if (entregador) el.value = entregador[f] || "";
        else el.value = f === "status" ? "Ativo" : "";
      });

      document.getElementById("btn-salvar-entregador").style.display = readonly
        ? "none"
        : "inline-flex";

      openModal("modal-entregador-backdrop");
    }

    document
      .getElementById("btn-salvar-entregador")
      .addEventListener("click", () => {
        const id = parseInt(document.getElementById("entregador-id").value || "0", 10);
        const nome = document.getElementById("entregador-nome").value.trim();
        if (!nome) {
          showToast("error", "Validação", "O campo Nome é obrigatório.");
          return;
        }
        const entregador = {
          id: id || db.seq.entregadores++,
          nome,
          cpf: document.getElementById("entregador-cpf").value.trim(),
          telefone: document.getElementById("entregador-telefone").value.trim(),
          veiculo: document.getElementById("entregador-veiculo").value.trim(),
          placa: document.getElementById("entregador-placa").value.trim(),
          status: document.getElementById("entregador-status").value,
        };

        const idx = db.entregadores.findIndex((c) => c.id === entregador.id);
        if (idx >= 0) db.entregadores[idx] = entregador;
        else db.entregadores.push(entregador);

        saveData();
        closeModal("modal-entregador-backdrop");
        renderAll();
        showToast("success", "Salvo", "Entregador salvo com sucesso.");
      });

    // ------------------ ENCOMENDAS ------------------
    let pageEncomendas = 1;
    const filterStatus = document.getElementById("filter-encomenda-status");
    const filterCliente = document.getElementById("filter-encomenda-cliente");
    const filterEntregador = document.getElementById("filter-encomenda-entregador");
    const filterData = document.getElementById("filter-encomenda-data");

    function populateSelectsClientesEntregadores() {
      const selectsClientes = [
        document.getElementById("encomenda-cliente"),
        filterCliente,
        document.getElementById("filtro-rel-cliente"),
      ];
      const selectsEntregadores = [
        document.getElementById("encomenda-entregador"),
        filterEntregador,
        document.getElementById("filtro-rel-entregador"),
      ];

      selectsClientes.forEach((sel, idx) => {
        const current = sel.value;
        sel.innerHTML = "";
        if (idx > 0) {
          const opt = document.createElement("option");
          opt.value = "";
          opt.textContent = "Cliente (todos)";
          sel.appendChild(opt);
        }
        db.clientes.forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c.id;
          opt.textContent = c.nome;
          sel.appendChild(opt);
        });
        if (current) sel.value = current;
      });

      selectsEntregadores.forEach((sel, idx) => {
        const current = sel.value;
        sel.innerHTML = "";
        if (idx > 0) {
          const opt = document.createElement("option");
          opt.value = "";
          opt.textContent = "Entregador (todos)";
          sel.appendChild(opt);
        }
        db.entregadores.forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c.id;
          opt.textContent = c.nome;
          sel.appendChild(opt);
        });
        if (current) sel.value = current;
      });
    }

    function renderEncomendas() {
      let list = [...db.encomendas];
      if (filterStatus.value) {
        list = list.filter((e) => e.status === filterStatus.value);
      }
      if (filterCliente.value) {
        list = list.filter((e) => e.idCliente === parseInt(filterCliente.value, 10));
      }
      if (filterEntregador.value) {
        list = list.filter(
          (e) => e.idEntregador === parseInt(filterEntregador.value, 10)
        );
      }
      if (filterData.value) {
        list = list.filter((e) => e.dataPrevista === filterData.value);
      }

      const total = list.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (pageEncomendas > totalPages) pageEncomendas = totalPages;

      const start = (pageEncomendas - 1) * pageSize;
      const pageItems = list.slice(start, start + pageSize);

      const tbody = document.getElementById("table-encomendas");
      tbody.innerHTML = "";

      if (!pageItems.length) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="8">Nenhuma encomenda encontrada.</td>`;
        tbody.appendChild(tr);
      } else {
        pageItems.forEach((e) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${e.codigo}</td>
            <td>${e.descricao || "-"}</td>
            <td>${getClienteNome(e.idCliente) || "-"}</td>
            <td>${getEntregadorNome(e.idEntregador) || "-"}</td>
            <td><span class="status-pill ${statusClass(e.status)}">${
            e.status
          }</span></td>
            <td>${formatDateISOToBR(e.dataEntrega || e.dataPrevista)}</td>
            <td>${e.recebedor || "-"}</td>
            <td>
              <button class="btn-sm icon-only" data-edit-encomenda="${e.id}">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="btn-sm icon-only danger" data-delete-encomenda="${e.id}">
                <i class="fa-solid fa-trash"></i>
              </button>
              <button class="btn-sm icon-only" data-finalizar-encomenda="${e.id}">
                <i class="fa-solid fa-circle-check"></i>
              </button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      }

      const pag = document.getElementById("pagination-encomendas");
      pag.innerHTML = `
        <span>Mostrando ${pageItems.length} de ${total} registros</span>
        <div class="pagination-buttons">
          <button ${
            pageEncomendas === 1 ? "disabled" : ""
          } data-pag-encomendas="prev">
            Anterior
          </button>
          <span>Página ${pageEncomendas}/${totalPages}</span>
          <button ${
            pageEncomendas === totalPages ? "disabled" : ""
          } data-pag-encomendas="next">
            Próxima
          </button>
        </div>
      `;
    }

    document
      .getElementById("pagination-encomendas")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-pag-encomendas]");
        if (!btn) return;
        const dir = btn.dataset.pagEncomendas;
        if (dir === "prev" && pageEncomendas > 1) pageEncomendas--;
        if (dir === "next") pageEncomendas++;
        renderEncomendas();
      });

    [filterStatus, filterCliente, filterEntregador, filterData].forEach((el) =>
      el.addEventListener("change", () => {
        pageEncomendas = 1;
        renderEncomendas();
      })
    );

    document.getElementById("btn-nova-encomenda").addEventListener("click", () => {
      openModalEncomenda();
    });

    document
      .getElementById("table-encomendas")
      .addEventListener("click", (e) => {
        const editBtn = e.target.closest("[data-edit-encomenda]");
        const delBtn = e.target.closest("[data-delete-encomenda]");
        const finBtn = e.target.closest("[data-finalizar-encomenda]");

        if (editBtn) {
          const id = parseInt(editBtn.dataset.editEncomenda, 10);
          const enc = db.encomendas.find((x) => x.id === id);
          if (!enc) return;
          openModalEncomenda(enc);
        } else if (delBtn) {
          const id = parseInt(delBtn.dataset.deleteEncomenda, 10);
          if (confirm("Deseja realmente excluir esta encomenda?")) {
            db.encomendas = db.encomendas.filter((x) => x.id !== id);
            saveData();
            renderAll();
            showToast("success", "Excluída", "Encomenda removida com sucesso.");
          }
        } else if (finBtn) {
          const id = parseInt(finBtn.dataset.finalizarEncomenda, 10);
          const enc = db.encomendas.find((x) => x.id === id);
          if (!enc) return;
          openModalFinalizacao(enc);
        }
      });

    function openModalEncomenda(encomenda = null) {
      const title = document.getElementById("modal-encomenda-titulo");
      const form = document.getElementById("form-encomenda");
      form.reset();
      document.getElementById("encomenda-id").value = encomenda ? encomenda.id : "";
      title.textContent = encomenda ? "Editar Encomenda" : "Nova Encomenda";

      populateSelectsClientesEntregadores();

      if (encomenda) {
        document.getElementById("encomenda-codigo").value = encomenda.codigo || "";
        document.getElementById("encomenda-peso").value = encomenda.peso || "";
        document.getElementById("encomenda-descricao").value =
          encomenda.descricao || "";
        document.getElementById("encomenda-cliente").value = encomenda.idCliente;
        document.getElementById("encomenda-entregador").value =
          encomenda.idEntregador;
        document.getElementById("encomenda-data-prevista").value =
          encomenda.dataPrevista || "";
        document.getElementById("encomenda-status").value = encomenda.status || "";
      }

      openModal("modal-encomenda-backdrop");
    }

    document
      .getElementById("btn-salvar-encomenda")
      .addEventListener("click", () => {
        const id = parseInt(document.getElementById("encomenda-id").value || "0", 10);
        const codigo = document.getElementById("encomenda-codigo").value.trim();
        if (!codigo) {
          showToast("error", "Validação", "O campo Código da Encomenda é obrigatório.");
          return;
        }
        const idCliente = parseInt(
          document.getElementById("encomenda-cliente").value,
          10
        );
        const idEntregador = parseInt(
          document.getElementById("encomenda-entregador").value,
          10
        );
        if (!idCliente || !idEntregador) {
          showToast(
            "error",
            "Validação",
            "Selecione um cliente e um entregador válidos."
          );
          return;
        }

        const encomenda = {
          id: id || db.seq.encomendas++,
          codigo,
          peso: parseFloat(document.getElementById("encomenda-peso").value || "0"),
          descricao: document.getElementById("encomenda-descricao").value.trim(),
          idCliente,
          idEntregador,
          dataPrevista: document.getElementById("encomenda-data-prevista").value,
          dataEntrega: id
            ? db.encomendas.find((x) => x.id === id)?.dataEntrega || ""
            : "",
          status: document.getElementById("encomenda-status").value,
          recebedor: id
            ? db.encomendas.find((x) => x.id === id)?.recebedor || ""
            : "",
          observacoes: id
            ? db.encomendas.find((x) => x.id === id)?.observacoes || ""
            : "",
        };

        const idx = db.encomendas.findIndex((c) => c.id === encomenda.id);
        if (idx >= 0) db.encomendas[idx] = encomenda;
        else db.encomendas.push(encomenda);

        saveData();
        closeModal("modal-encomenda-backdrop");
        renderAll();
        showToast("success", "Salvo", "Encomenda salva com sucesso.");
      });

    // ------------------ FINALIZAÇÃO DE ENTREGA ------------------
    function openModalFinalizacao(encomenda) {
      document.getElementById("finalizacao-encomenda-id").value = encomenda.id;
      document.getElementById("finalizacao-codigo").value = encomenda.codigo;
      document.getElementById("finalizacao-cliente").value = getClienteNome(
        encomenda.idCliente
      );
      document.getElementById("finalizacao-entregador").value = getEntregadorNome(
        encomenda.idEntregador
      );
      document.getElementById("finalizacao-recebedor").value =
        encomenda.recebedor || "";
      document.getElementById("finalizacao-observacoes").value =
        encomenda.observacoes || "";

      const hoje = new Date().toISOString().slice(0, 10);
      document.getElementById("finalizacao-data").value =
        encomenda.dataEntrega || hoje;

      openModal("modal-finalizacao-backdrop");
    }

    document
      .getElementById("btn-confirmar-entrega")
      .addEventListener("click", () => {
        const id = parseInt(
          document.getElementById("finalizacao-encomenda-id").value,
          10
        );
        const enc = db.encomendas.find((x) => x.id === id);
        if (!enc) return;
        const recebedor = document
          .getElementById("finalizacao-recebedor")
          .value.trim();
        if (!recebedor) {
          showToast(
            "error",
            "Validação",
            "Informe o nome de quem recebeu a encomenda."
          );
          return;
        }

        enc.dataEntrega = document.getElementById("finalizacao-data").value;
        enc.recebedor = recebedor;
        enc.observacoes = document
          .getElementById("finalizacao-observacoes")
          .value.trim();
        enc.status = "Entregue";

        saveData();
        closeModal("modal-finalizacao-backdrop");
        renderAll();
        showToast("success", "Entrega concluída", "Status alterado para Entregue.");
      });

    // ------------------ RELATÓRIOS ------------------
    let pageRelatorios = 1;

    function renderRelatorios() {
      const fCliente = document.getElementById("filtro-rel-cliente").value;
      const fEntregador = document.getElementById("filtro-rel-entregador").value;
      const fStatus = document.getElementById("filtro-rel-status").value;
      const fDataIni = document.getElementById("filtro-rel-data-inicial").value;
      const fDataFim = document.getElementById("filtro-rel-data-final").value;

      let list = [...db.encomendas];

      if (fCliente) {
        list = list.filter((e) => e.idCliente === parseInt(fCliente, 10));
      }
      if (fEntregador) {
        list = list.filter((e) => e.idEntregador === parseInt(fEntregador, 10));
      }
      if (fStatus) {
        list = list.filter((e) => e.status === fStatus);
      }
      if (fDataIni) {
        list = list.filter(
          (e) =>
            (e.dataEntrega || e.dataPrevista || "") >= fDataIni
        );
      }
      if (fDataFim) {
        list = list.filter(
          (e) =>
            (e.dataEntrega || e.dataPrevista || "") <= fDataFim
        );
      }

      const total = list.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (pageRelatorios > totalPages) pageRelatorios = totalPages;

      const start = (pageRelatorios - 1) * pageSize;
      const pageItems = list.slice(start, start + pageSize);

      const tbody = document.getElementById("table-relatorios");
      tbody.innerHTML = "";

      if (!pageItems.length) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="6">Nenhuma entrega encontrada para os filtros selecionados.</td>`;
        tbody.appendChild(tr);
      } else {
        pageItems.forEach((e) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${e.codigo}</td>
            <td>${getClienteNome(e.idCliente) || "-"}</td>
            <td>${getEntregadorNome(e.idEntregador) || "-"}</td>
            <td><span class="status-pill ${statusClass(e.status)}">${
            e.status
          }</span></td>
            <td>${formatDateISOToBR(e.dataEntrega || e.dataPrevista)}</td>
            <td>${e.recebedor || "-"}</td>
          `;
          tbody.appendChild(tr);
        });
      }

      const pag = document.getElementById("pagination-relatorios");
      pag.innerHTML = `
        <span>Mostrando ${pageItems.length} de ${total} registros</span>
        <div class="pagination-buttons">
          <button ${
            pageRelatorios === 1 ? "disabled" : ""
          } data-pag-relatorios="prev">
            Anterior
          </button>
          <span>Página ${pageRelatorios}/${totalPages}</span>
          <button ${
            pageRelatorios === totalPages ? "disabled" : ""
          } data-pag-relatorios="next">
            Próxima
          </button>
        </div>
      `;
    }

    document
      .getElementById("pagination-relatorios")
      .addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-pag-relatorios]");
        if (!btn) return;
        const dir = btn.dataset.pagRelatorios;
        if (dir === "prev" && pageRelatorios > 1) pageRelatorios--;
        if (dir === "next") pageRelatorios++;
        renderRelatorios();
      });

    document.getElementById("btn-gerar-relatorio").addEventListener("click", () => {
      pageRelatorios = 1;
      renderRelatorios();
      showToast("success", "Relatório gerado", "Resultados atualizados.");
    });

    document.getElementById("btn-exportar-pdf").addEventListener("click", () => {
      showToast(
        "warning",
        "PDF não implementado",
        "Nesta versão de demonstração o PDF não é gerado."
      );
    });

    document.getElementById("btn-imprimir").addEventListener("click", () => {
      window.print();
    });

    // ------------------ RENDER GERAL ------------------
    function renderAll() {
      populateSelectsClientesEntregadores();
      updateDashboardCards();
      updateStatusChart();
      updateUltimasEntregas();

      renderClientes();
      renderEntregadores();
      renderEncomendas();
      renderRelatorios();
    }

    // Caso queira iniciar já logado durante o desenvolvimento,
    // descomente as 3 linhas abaixo:
    loginPage.style.display = "none";
    appDiv.style.display = "block";
    renderAll();
