function validarCampo(campo) {
  var valor = campo.value.trim();

  if (campo.required && valor == "") {
    return "Preencha este campo.";
  }

  if (campo.type == "email" && valor != "") {
    var formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formatoEmail.test(valor)) {
      return "Informe um e-mail válido.";
    }
  }

  if (valor != "" && campo.minLength > 0 && valor.length < campo.minLength) {
    return "Use pelo menos " + campo.minLength + " caracteres.";
  }

  if (campo.id == "confirmar") {
    var senha = document.getElementById("senha");
    if (campo.value != senha.value) {
      return "As senhas não conferem.";
    }
  }

  return "";
}

function mostrarErro(campo, mensagem) {
  var paragrafo = document.getElementById("e-" + campo.name);

  if (mensagem != "") {
    campo.classList.add("erro-campo");
    campo.setAttribute("aria-invalid", "true");
  } else {
    campo.classList.remove("erro-campo");
    campo.setAttribute("aria-invalid", "false");
  }

  if (paragrafo != null) {
    paragrafo.textContent = mensagem;
  }
}

function prepararFormulario(formulario) {
  var campos = formulario.querySelectorAll("input, select, textarea");

  for (var i = 0; i < campos.length; i++) {
    campos[i].addEventListener("blur", function () {
      mostrarErro(this, validarCampo(this));
    });
  }

  formulario.addEventListener("submit", function (evento) {
    var tudoCerto = true;
    var primeiroComErro = null;

    for (var j = 0; j < campos.length; j++) {
      var mensagem = validarCampo(campos[j]);
      mostrarErro(campos[j], mensagem);

      if (mensagem != "") {
        tudoCerto = false;
        if (primeiroComErro == null) {
          primeiroComErro = campos[j];
        }
      }
    }

    if (!tudoCerto) {
      evento.preventDefault();
      primeiroComErro.focus();
    }
  });
}

var semJs = (window.location.search.indexOf("semjs") != -1);

if (!semJs) {
  var formularios = document.querySelectorAll("form[data-validate]");
  for (var k = 0; k < formularios.length; k++) {
    prepararFormulario(formularios[k]);
  }
}

var campoTipo = document.getElementById("tipo");
if (campoTipo != null) {
  var tipoDoLink = new URLSearchParams(window.location.search).get("tipo");
  if (tipoDoLink != null) {
    campoTipo.value = tipoDoLink;
  }
}
