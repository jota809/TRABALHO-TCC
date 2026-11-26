const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const crypto = require("crypto");

function gerarHash(senha) {
  var sal = crypto.randomBytes(16).toString("hex");
  return sal + ":" + crypto.scryptSync(senha, sal, 64).toString("hex");
}

function conferirHash(senha, guardado) {
  var partes = guardado.split(":");
  var hash = crypto.scryptSync(senha, partes[0], 64);
  return crypto.timingSafeEqual(hash, Buffer.from(partes[1], "hex"));
}

var usuarios = [];
var projetos = [];
var mensagens = [];
var perfis = [
  { nome: "Ana Souza", escolaridade: "Ensino técnico", curso: "Técnico em Informática", habilidades: "HTML, CSS, JavaScript", certificados: "Curso de Git" },
  { nome: "Bruno Lima", escolaridade: "Ensino médio", curso: "Escola Estadual Centro", habilidades: "Design, Canva, redes sociais", certificados: "" },
  { nome: "Carla Dias", escolaridade: "Ensino superior", curso: "Administração (cursando)", habilidades: "Excel, atendimento, vendas", certificados: "Curso de Excel básico" }
];

function dados(title, desc, page) {
  return { title: title, desc: desc, page: page, erros: null, valores: {}, retorno: null, lista: [] };
}

router.get("/", function (req, res) {
  res.render("pages/index", dados("Início", "Plataforma para estudantes conquistarem o primeiro emprego.", "/"));
});

router.get("/login", function (req, res) {
  res.render("pages/login", dados("Entrar", "Acesse sua conta workedin.", "/login"));
});

router.get("/cadastro", function (req, res) {
  res.render("pages/cadastro", dados("Cadastro", "Crie sua conta workedin.", "/cadastro"));
});

router.get("/categorias", function (req, res) {
  res.render("pages/categorias", dados("Categorias", "Áreas de atuação para estudantes.", "/categorias"));
});

router.get("/categoria", function (req, res) {
  res.render("pages/categoria", dados("Vagas por categoria", "Vagas filtradas por categoria.", "/categoria"));
});

router.get("/projetos", function (req, res) {
  var d = dados("Projetos", "Projetos de estudantes e jovens talentos.", "/projetos");
  d.lista = projetos;
  res.render("pages/lista-projetos", d);
});

router.get("/meus-projetos", function (req, res) {
  var d = dados("Meus projetos", "Seus projetos escolares e técnicos.", "/meus-projetos");
  d.lista = projetos;
  res.render("pages/projetos", d);
});

router.get("/mensagens", function (req, res) {
  var d = dados("Mensagens", "Converse com empresas e candidatos.", "/mensagens");
  d.lista = mensagens;
  res.render("pages/mensagens", d);
});

router.get("/dicas", function (req, res) {
  res.render("pages/dicas", dados("Dicas de carreira", "Currículo e entrevista para quem está começando.", "/dicas"));
});

router.get("/perfil", function (req, res) {
  res.render("pages/perfil", dados("Meu perfil", "Perfil com habilidades e cursos.", "/perfil"));
});

router.get("/ajuda", function (req, res) {
  res.render("pages/ajuda", dados("Central de ajuda", "Dúvidas frequentes.", "/ajuda"));
});

router.get("/sobre", function (req, res) {
  res.render("pages/sobre", dados("Sobre o workedin", "Objetivo e diferenciais do workedin.", "/sobre"));
});

router.get("/candidatos", function (req, res) {
  var busca = String(req.query.habilidade || "");
  var d = dados("Candidatos", "Busca de candidatos por habilidade.", "/candidatos");
  d.valores = { habilidade: busca };
  for (var i = 0; i < perfis.length; i++) {
    var texto = (perfis[i].habilidades + " " + perfis[i].curso).toLowerCase();
    if (texto.indexOf(busca.toLowerCase()) != -1) {
      d.lista.push(perfis[i]);
    }
  }
  res.render("pages/candidatos", d);
});

router.post(
  "/cadastro",
  body("tipo").isIn(["estudante", "empresa"]).withMessage("Escolha estudante ou empresa."),
  body("nome").isLength({ min: 3, max: 80 }).withMessage("Nome deve ter de 3 a 80 caracteres!"),
  body("email").isEmail().withMessage("Informe um e-mail válido."),
  body("senha").isLength({ min: 8, max: 72 }).withMessage("A senha precisa ter 8 caracteres ou mais."),

  function (req, res) {
    const errors = validationResult(req);
    var d = dados("Cadastro", "Crie sua conta workedin.", "/cadastro");
    d.valores = req.body;

    if (!errors.isEmpty()) {
      d.erros = errors;
      return res.render("pages/cadastro", d);
    }
    if (req.body.senha != req.body.confirmar) {
      d.retorno = { msg: "As senhas não conferem." };
      return res.render("pages/cadastro", d);
    }
    for (var i = 0; i < usuarios.length; i++) {
      if (usuarios[i].email == req.body.email) {
        d.retorno = { msg: "Este e-mail já está cadastrado.", link: "/login", txt: "Entrar" };
        return res.render("pages/cadastro", d);
      }
    }

    usuarios.push({ nome: req.body.nome, email: req.body.email, tipo: req.body.tipo, senha: gerarHash(req.body.senha) });
    d.valores = {};
    d.retorno = { msg: "Conta criada com sucesso!", link: "/login", txt: "Ir para o login" };
    return res.render("pages/cadastro", d);
  }
);

router.post(
  "/login",
  body("email").isEmail().withMessage("Informe um e-mail válido."),
  body("senha").isLength({ min: 8, max: 72 }).withMessage("A senha precisa ter 8 caracteres ou mais."),

  function (req, res) {
    const errors = validationResult(req);
    var d = dados("Entrar", "Acesse sua conta workedin.", "/login");
    d.valores = req.body;

    if (!errors.isEmpty()) {
      d.erros = errors;
      return res.render("pages/login", d);
    }
    for (var i = 0; i < usuarios.length; i++) {
      if (usuarios[i].email == req.body.email && conferirHash(req.body.senha, usuarios[i].senha)) {
        d.valores = {};
        d.retorno = { msg: "Login feito com sucesso!", link: "/", txt: "Ir para o início" };
        return res.render("pages/login", d);
      }
    }
    d.retorno = { msg: "E-mail ou senha incorretos." };
    return res.render("pages/login", d);
  }
);

router.post(
  "/perfil",
  body("nome").isLength({ min: 3, max: 80 }).withMessage("Informe seu nome completo."),
  body("escolaridade").isIn(["Ensino médio", "Ensino técnico", "Ensino superior"]).withMessage("Escolha sua escolaridade."),
  body("curso").isLength({ min: 2, max: 80 }).withMessage("Informe seu curso ou escola."),
  body("habilidades").isLength({ min: 3, max: 200 }).withMessage("Liste ao menos uma habilidade."),
  body("certificados").isLength({ max: 200 }).withMessage("Máximo de 200 caracteres."),

  function (req, res) {
    const errors = validationResult(req);
    var d = dados("Meu perfil", "Perfil com habilidades e cursos.", "/perfil");

    if (!errors.isEmpty()) {
      d.erros = errors;
      d.valores = req.body;
      return res.render("pages/perfil", d);
    }
    perfis.push({
      nome: req.body.nome,
      escolaridade: req.body.escolaridade,
      curso: req.body.curso,
      habilidades: req.body.habilidades,
      certificados: req.body.certificados
    });
    d.retorno = { msg: "Perfil salvo! Empresas já podem encontrar você.", link: "/candidatos", txt: "Ver candidatos" };
    return res.render("pages/perfil", d);
  }
);

router.post(
  "/projetos",
  body("titulo").isLength({ min: 3, max: 80 }).withMessage("O título precisa ter de 3 a 80 caracteres."),
  body("descricao").isLength({ min: 10, max: 300 }).withMessage("A descrição precisa ter de 10 a 300 caracteres."),

  function (req, res) {
    const errors = validationResult(req);
    var d = dados("Projetos", "Projetos de estudantes e jovens talentos.", "/projetos");
    d.lista = projetos;

    if (!errors.isEmpty()) {
      d.erros = errors;
      d.valores = req.body;
      return res.render("pages/lista-projetos", d);
    }
    projetos.unshift({ titulo: req.body.titulo, descricao: req.body.descricao });
    d.retorno = { msg: "Projeto adicionado!" };
    return res.render("pages/lista-projetos", d);
  }
);

router.post(
  "/meus-projetos",
  body("titulo").isLength({ min: 3, max: 80 }).withMessage("O título precisa ter de 3 a 80 caracteres."),
  body("descricao").isLength({ min: 10, max: 300 }).withMessage("A descrição precisa ter de 10 a 300 caracteres."),

  function (req, res) {
    const errors = validationResult(req);
    var d = dados("Meus projetos", "Seus projetos escolares e técnicos.", "/meus-projetos");

    if (!errors.isEmpty()) {
      d.erros = errors;
      d.valores = req.body;
      d.lista = projetos;
      return res.render("pages/projetos", d);
    }
    projetos.unshift({ titulo: req.body.titulo, descricao: req.body.descricao });
    d.lista = projetos;
    d.retorno = { msg: "Projeto adicionado!" };
    return res.render("pages/projetos", d);
  }
);

router.post(
  "/mensagens",
  body("texto").isLength({ min: 1, max: 500 }).withMessage("Escreva uma mensagem de até 500 caracteres."),

  function (req, res) {
    const errors = validationResult(req);
    var d = dados("Mensagens", "Converse com empresas e candidatos.", "/mensagens");

    if (!errors.isEmpty()) {
      d.erros = errors;
      d.valores = req.body;
      d.lista = mensagens;
      return res.render("pages/mensagens", d);
    }
    mensagens.unshift({ texto: req.body.texto });
    d.lista = mensagens;
    d.retorno = { msg: "Mensagem enviada!" };
    return res.render("pages/mensagens", d);
  }
);

module.exports = router;
