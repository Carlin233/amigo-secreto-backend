const express = require("express")
const cors = require("cors")
const sqlite3 = require("sqlite3").verbose()

const app = express()
app.use(cors())
app.use(express.json())

const db = new sqlite3.Database("./amigo_secreto.db")

db.run(`
  CREATE TABLE IF NOT EXISTS participantes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    sorteado TEXT
  )
`)

app.post("/participantes", (req, res) => {
  const { nome } = req.body
  db.run("INSERT INTO participantes (nome) VALUES (?)", [nome])
  res.json({ ok: true })
})

app.get("/participantes", (req, res) => {
  db.all("SELECT * FROM participantes", (err, rows) => {
    res.json(rows)
  })
})

app.post("/sortear", (req, res) => {
  db.all("SELECT * FROM participantes", (err, participantes) => {
    let nomes = participantes.map(p => p.nome)
    let embaralhado = [...nomes].sort(() => Math.random() - 0.5)

    participantes.forEach((p, i) => {
      let sorteado = embaralhado[i]
      if (sorteado === p.nome) {
        sorteado = embaralhado[(i + 1) % embaralhado.length]
      }
      db.run(
        "UPDATE participantes SET sorteado = ? WHERE id = ?",
        [sorteado, p.id]
      )
    })

    res.json({ mensagem: "Sorteio realizado!" })
  })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log("Servidor rodando na porta " + PORT)
})