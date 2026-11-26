const express = require("express");
const path = require("path");
const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "app", "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "app", "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

var rotas = require("./app/routes/router");
app.use("/", rotas);

function iniciar(porta) {
  var servidor = app.listen(porta, () => {
    console.log(`Servidor ouvindo na porta ${porta}`);
    console.log(`http://localhost:${porta}`);
  });

  servidor.on("error", (erro) => {
    if (erro.code == "EADDRINUSE") {
      console.log(`Porta ${porta} ocupada, tentando a ${porta + 1}...`);
      iniciar(porta + 1);
    } else {
      throw erro;
    }
  });
}

iniciar(Number(port));
