const test = require('node:test'),
  assert = require('node:assert/strict');
const { fixtures, standings, rounds, textTable } = require('../matchRules');
test('2 a 6 equipes se encontram uma vez por turno sem repetir uma equipe na rodada', () => {
  for (let n = 2; n <= 6; n++) {
    const single = fixtures(n),
      double = fixtures(n, true);
    assert.equal(single.length, (n * (n - 1)) / 2);
    assert.equal(
      new Set(single.map((g) => [g.home, g.away].sort().join('-'))).size,
      single.length,
    );
    assert.equal(new Set(double.map((g) => g.key)).size, n * (n - 1));
    const agenda = rounds(n, double, {}, 0, 'Todas');
    for (const r of agenda) {
      const ids = r.games.flatMap((g) => [g.home, g.away]);
      if (r.bye) ids.push(r.bye);
      assert.deepEqual(
        ids.sort(),
        Array.from({ length: n }, (_, i) => i + 1),
      );
    }
  }
});
test('0 a 0 conta como empate, a correção substitui o resultado anterior', () => {
  const games = fixtures(2),
    key = games[0].key;
  const table = standings(2, games, { [key]: [0, 0] });
  assert.equal(table[0].points, 1);
  assert.equal(table[1].tied, 1);
  const fixed = standings(2, games, { [key]: [1, 4] });
  assert.equal(fixed[0].points, 3);
  assert.equal(fixed[0].balance, 3);
  assert.equal(fixed[1].lost, 1);
  assert.throws(() => standings(2, games, { [key]: [-1, 0] }));
});
test('filtra partidas, preserva folgas e não inclui os atletas no resumo', () => {
  const games = fixtures(3),
    scores = { [games[0].key]: [2, 2] };
  assert.equal(rounds(3, games, scores, 0, 'Pendentes').length, 2);
  assert.equal(rounds(3, games, scores, games[0].home, 'Disputadas').length, 1);
  assert.equal(rounds(3, games, scores, 1, 'Todas').length, 3);
  const text = textTable(standings(3, games, scores), games, scores, [
    'Sul',
    'Norte',
    'Leste',
  ]);
  assert.match(text, /2 × 2/);
  assert.match(text, /Leste/);
});
