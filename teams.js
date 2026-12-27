"use strict";

function cleanName(name) {
  if (typeof name !== "string") throw new TypeError("Digite o nome do jogador.");
  const clean = name.trim().replace(/\s+/gu, " ").normalize("NFC");
  if (!clean || clean.length > 36) throw new RangeError("Use um nome com até 36 caracteres.");
  return clean;
}

function nameKey(name) {
  return cleanName(name).toLocaleLowerCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function checkLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > 5) {
    throw new RangeError("Escolha um nível de 1 a 5.");
  }
}

function addPlayer(players, name, level) {
  const normalized = cleanName(name);
  const key = nameKey(normalized);
  checkLevel(level);
  if (players.some(p => nameKey(p.name) === key)) {
    throw new Error("Esse nome já está na lista. Use um sobrenome para diferenciar.");
  }
  return [...players, {name: normalized, level}];
}

function removePlayer(players, name) {
  const key = nameKey(name);
  return players.filter(p => nameKey(p.name) !== key);
}

function splitTeams(players, count) {
  if (!Number.isInteger(count) || count < 2 || count > 6) {
    throw new RangeError("Escolha entre 2 e 6 equipes.");
  }
  if (players.length < count) throw new RangeError("Adicione ao menos uma pessoa por equipe.");
  const seen = new Set();
  const ranked = players.map(({name, level}) => {
    checkLevel(level);
    const key = nameKey(name);
    if (seen.has(key)) throw new Error("Há nomes repetidos na lista.");
    seen.add(key);
    return {name: cleanName(name), level};
  }).sort((a, b) => b.level - a.level);

  const teams = Array.from({length: count}, (_, i) => ({number: i+1, points: 0, players: []}));
  for (const player of ranked) {
    // Priorize o menor elenco. Em empate, favoreça a soma de níveis mais baixa.
    const target = teams.reduce((best, current) => {
      const difference = current.players.length - best.players.length;
      return difference < 0 || (difference === 0 && current.points < best.points) ? current : best;
    });
    target.players.push(player);
    target.points += player.level;
  }
  return teams;
}

module.exports = {addPlayer, removePlayer, splitTeams};
