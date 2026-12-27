'use strict';

// Round-robin with a fixed pivot and a bye when the team count is odd.
function fixtures(count, returnLeg = false) {
  if (!Number.isInteger(count) || count < 2 || count > 6)
    throw Error('Escolha de 2 a 6 equipes.');
  const ring = Array.from({ length: count }, (_, i) => i + 1);
  if (count % 2) ring.push(null);
  const games = [];
  for (let round = 1; round < ring.length; round++) {
    for (let k = 0; k < ring.length / 2; k++) {
      const pair = [ring[k], ring[ring.length - 1 - k]];
      if (pair.includes(null)) continue;
      if ((round + k) % 2 === 0) pair.reverse();
      const [home, away] = pair;
      games.push({ round, home, away, key: home + '-' + away });
    }
    ring.splice(1, 0, ring.pop());
  }
  if (!returnLeg) return games;
  return games.concat(
    games.map(({ home, away, round }) => ({
      round: round + ring.length - 1,
      home: away,
      away: home,
      key: away + '-' + home,
    })),
  );
}
function standings(count, games, scores) {
  const table = Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    played: 0,
    won: 0,
    tied: 0,
    lost: 0,
    goals: 0,
    against: 0,
    balance: 0,
    points: 0,
  }));
  for (const game of games) {
    const score = scores[game.key];
    if (!score) continue;
    if (
      !Array.isArray(score) ||
      score.length !== 2 ||
      score.some((n) => !Number.isInteger(n) || n < 0 || n > 999)
    )
      throw Error('Revise os gols.');
    for (const [idx, n] of [game.home, game.away].entries()) {
      const team = table[n - 1],
        own = score[idx],
        rival = score[1 - idx];
      team.played++;
      team.goals += own;
      team.against += rival;
      team.balance += own - rival;
      if (own > rival) {
        team.won++;
        team.points += 3;
      } else if (own === rival) {
        team.tied++;
        team.points++;
      } else team.lost++;
    }
  }
  return table.sort(
    (a, b) =>
      b.points - a.points ||
      b.balance - a.balance ||
      b.goals - a.goals ||
      a.number - b.number,
  );
}
function rounds(count, games, scores, team, filter) {
  const all = Array.from(new Set(games.map((g) => g.round)));
  return all
    .map((number) => {
      const original = games.filter((g) => g.round === number);
      const bye = Array.from({ length: count }, (_, i) => i + 1).find(
        (n) => !original.some((g) => g.home === n || g.away === n),
      );
      const show = original.filter(
        (g) =>
          (!team || g.home === team || g.away === team) &&
          (filter === 'Todas' ||
            (filter === 'Pendentes' ? !scores[g.key] : !!scores[g.key])),
      );
      return {
        number,
        games: show,
        bye: (!team || team === bye) && filter === 'Todas' ? bye : null,
      };
    })
    .filter((r) => r.bye || r.games.length);
}
function textTable(table, games, scores, names) {
  return [
    'Classificação · pontos / saldo / gols',
    ...table.map(
      (t, i) =>
        i +
        1 +
        '. ' +
        names[t.number - 1] +
        ' · ' +
        t.points +
        ' / ' +
        t.balance +
        ' / ' +
        t.goals,
    ),
    '',
    ...games.map(
      (g) =>
        'R' +
        g.round +
        ' · ' +
        names[g.home - 1] +
        ' ' +
        (scores[g.key] ? scores[g.key].join(' × ') : 'vs.') +
        ' ' +
        names[g.away - 1],
    ),
  ].join('\n');
}
module.exports = { fixtures, rounds, standings, textTable };
