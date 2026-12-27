const test = require("node:test");
const assert = require("node:assert/strict");
const {addPlayer, removePlayer, splitTeams} = require("./teams.js");

const players = [
  {name: "Lia", level: 3}, {name: "Bia", level: 5},
  {name: "Leo", level: 1}, {name: "Ana", level: 3},
];

test("normaliza o nome sem alterar a lista anterior", () => {
  const next = addPlayer(players, "  João    Marcos  ", 4);
  assert.equal(players.length, 4);
  assert.deepEqual(next[4], {name: "João Marcos", level: 4});
  assert.throws(() => addPlayer(next, "joao MARCOS", 2), /nome já/);
});

test("recusa nomes vazios e níveis inválidos", () => {
  for (const name of ["  ", "x".repeat(37), null]) assert.throws(() => addPlayer([], name, 2));
  for (const n of [0, 1.5, 6, "3", NaN]) assert.throws(() => addPlayer([], "Jogador", n));
});

test("remove por nome e preserva o restante", () => {
  const next = removePlayer(players, "  LIA ");
  assert.deepEqual(next, players.slice(1));
  assert.equal(players.length, 4);
});

test("equilibra as somas no exemplo sem reordenar a entrada", () => {
  const teams = splitTeams(players, 2);
  assert.deepEqual(teams.map(t => t.points), [6, 6]);
  assert.deepEqual(teams[0].players.map(p => p.name), ["Bia", "Leo"]);
  assert.equal(players[0].name, "Lia");
});

test("mantém o desempate pela ordem de cadastro", () => {
  const equal = players.map(p => ({...p, level: 3}));
  assert.deepEqual(splitTeams(equal, 2)[0].players.map(p => p.name), ["Lia", "Leo"]);
});

test("recusa times vazios, parâmetros inválidos e duplicidade externa", () => {
  for (const n of [0, 1, 2.5, 5, 7]) assert.throws(() => splitTeams(players, n));
  assert.throws(() => splitTeams([...players, {name:"  biá ", level: 1}], 2), /repetidos/);
});

test("distribui cada pessoa uma vez e nunca deixa a diferença de tamanho passar de um", () => {
  for (let n = 2; n <= 6; n++) {
    for (let length = n; length <= 60; length++) {
      const group = Array.from({length}, (_, i) => ({name: "Pessoa " + i, level: 1 + (i*3)%5}));
      const teams = splitTeams(group, n);
      const sizes = teams.map(t => t.players.length);
      assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
      assert.deepEqual(teams.flatMap(t => t.players.map(p => p.name)).sort(), group.map(p => p.name).sort());
      for (const team of teams) assert.equal(team.points, team.players.reduce((s, p) => s + p.level, 0));
    }
  }
});
