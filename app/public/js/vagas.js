var categorias = [
  { id: "design", nome: "Design", descricao: "Logos, posts e identidade visual" },
  { id: "programacao", nome: "Programação", descricao: "Sites, apps e automações" },
  { id: "marketing", nome: "Marketing", descricao: "Redes sociais e divulgação" },
  { id: "vendas", nome: "Vendas e atendimento", descricao: "Lojas, comércio e atendimento" },
  { id: "administrativo", nome: "Administrativo", descricao: "Rotinas de escritório" }
];

var vagas = [
  { titulo: "Jovem aprendiz de design", empresa: "Padaria Central", tipo: "Jovem aprendiz", categoria: "design" },
  { titulo: "Estágio em desenvolvimento web", empresa: "Tech Bairro", tipo: "Estágio", categoria: "programacao" },
  { titulo: "Primeiro emprego em redes sociais", empresa: "Geladinhos da Lu", tipo: "Primeiro emprego", categoria: "marketing" },
  { titulo: "Atendente de loja", empresa: "Moda Jovem", tipo: "Primeiro emprego", categoria: "vendas" },
  { titulo: "Jovem aprendiz administrativo", empresa: "Contabilidade Silva", tipo: "Jovem aprendiz", categoria: "administrativo" },
  { titulo: "Estágio em suporte técnico", empresa: "InfoCell", tipo: "Estágio", categoria: "programacao" }
];

var parametrosVagas = new URLSearchParams(window.location.search);

function mostrarCategorias() {
  var lista = document.querySelector("[data-categorias]");
  if (lista == null) {
    return;
  }

  var tituloTag = lista.getAttribute("data-titulo") || "h3";

  for (var i = 0; i < categorias.length; i++) {
    var categoria = categorias[i];
    var item = document.createElement("li");
    item.className = "card";
    item.innerHTML =
      "<" + tituloTag + '><a href="/categoria?c=' + categoria.id + '">' + categoria.nome + "</a></" + tituloTag + ">" +
      "<p>" + categoria.descricao + "</p>";
    lista.appendChild(item);
  }
}

function mostrarVagas() {
  var lista = document.querySelector("[data-vagas]");
  if (lista == null) {
    return;
  }

  var tituloTag = lista.getAttribute("data-titulo") || "h3";
  var categoriaEscolhida = parametrosVagas.get("c");
  var tipoEscolhido = parametrosVagas.get("tipo");
  var busca = parametrosVagas.get("q");
  if (busca == null) {
    busca = "";
  }
  busca = busca.toLowerCase();

  var titulo = document.getElementById("titulo-cat");
  if (titulo != null && categoriaEscolhida != null) {
    for (var i = 0; i < categorias.length; i++) {
      if (categorias[i].id == categoriaEscolhida) {
        titulo.textContent = categorias[i].nome;
      }
    }
  }

  var quantas = 0;

  for (var j = 0; j < vagas.length; j++) {
    var vaga = vagas[j];

    var passaCategoria = (categoriaEscolhida == null || vaga.categoria == categoriaEscolhida);
    var passaTipo = (tipoEscolhido == null || vaga.tipo == tipoEscolhido);
    var texto = (vaga.titulo + " " + vaga.empresa).toLowerCase();
    var passaBusca = (texto.indexOf(busca) != -1);

    if (passaCategoria && passaTipo && passaBusca) {
      var item = document.createElement("li");
      item.className = "card";
      item.innerHTML =
        '<span class="tag">' + vaga.tipo + "</span>" +
        "<" + tituloTag + ">" + vaga.titulo + "</" + tituloTag + ">" +
        "<p>" + vaga.empresa + "</p>";
      lista.appendChild(item);
      quantas++;
    }
  }

  if (quantas == 0) {
    var aviso = document.createElement("li");
    aviso.className = "card";
    aviso.textContent = "Nenhuma vaga encontrada. Tente outra categoria.";
    lista.appendChild(aviso);
  }
}

function mostrarFiltros() {
  var area = document.querySelector("[data-filtro]");
  if (area == null) {
    return;
  }

  var opcoes = ["Todas", "Jovem aprendiz", "Estágio", "Primeiro emprego"];

  var tipoAtual = parametrosVagas.get("tipo");
  if (tipoAtual == null) {
    tipoAtual = "Todas";
  }

  for (var i = 0; i < opcoes.length; i++) {
    var parametros = new URLSearchParams(window.location.search);
    if (opcoes[i] == "Todas") {
      parametros.delete("tipo");
    } else {
      parametros.set("tipo", opcoes[i]);
    }

    var link = document.createElement("a");
    link.className = "tag";
    link.textContent = opcoes[i];
    link.href = "/categoria?" + parametros.toString();

    if (opcoes[i] == tipoAtual) {
      link.setAttribute("aria-current", "true");
    }

    area.appendChild(link);
  }
}

mostrarCategorias();
mostrarVagas();
mostrarFiltros();
