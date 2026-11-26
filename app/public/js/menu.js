var botaoMenu = document.getElementById("menu-btn");
var menu = document.getElementById("menu");

function mostrarMenu(abrir) {
  menu.classList.toggle("open", abrir);
  botaoMenu.setAttribute("aria-expanded", abrir);
}

if (botaoMenu != null && menu != null) {
  botaoMenu.addEventListener("click", function () {
    mostrarMenu(!menu.classList.contains("open"));
  });

  document.addEventListener("click", function (evento) {
    var tocouNoMenu = menu.contains(evento.target);
    var tocouNoBotao = botaoMenu.contains(evento.target);
    if (!tocouNoMenu && !tocouNoBotao) {
      mostrarMenu(false);
    }
  });

  document.addEventListener("keydown", function (evento) {
    if (evento.key == "Escape" && menu.classList.contains("open")) {
      mostrarMenu(false);
      botaoMenu.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth >= 768) {
      mostrarMenu(false);
    }
  });
}
