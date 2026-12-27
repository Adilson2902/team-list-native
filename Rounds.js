import React, { useState } from 'react';
import {
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fixtures, rounds, standings, textTable } from './matchRules';

function Pick({ label, active = false, press, hint, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint || label}
      accessibilityState={{ selected: active, disabled }}
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => [
        s.button,
        active && s.active,
        (pressed || disabled) && s.faded,
      ]}
    >
      <Text style={[s.label, active && s.light]}>{label}</Text>
    </Pressable>
  );
}
function Score({ game, value, names, save, remove }) {
  const [editing, setEditing] = useState(false);
  const [scores, setScores] = useState(['', '']);
  const [warning, setWarning] = useState('');
  const teams = [names[game.home - 1], names[game.away - 1]];
  const match = teams.join(' contra ');
  function start() {
    setScores(value ? value.map(String) : ['', '']);
    setEditing(true);
    setWarning('');
  }
  function submit() {
    if (!scores.every((x) => /^\d{1,3}$/.test(x))) {
      setWarning('Informe dois placares entre 0 e 999.');
      return;
    }
    save(scores.map(Number));
    setEditing(false);
  }
  return (
    <View style={s.game}>
      <Text style={s.title}>
        {teams[0]} {value ? value.join(' × ') : '×'} {teams[1]}
      </Text>
      {editing ? (
        <View>
          {teams.map((name, i) => (
            <View key={i} style={s.row}>
              <Text style={s.fill}>{name}</Text>
              <TextInput
                style={s.number}
                keyboardType="number-pad"
                maxLength={3}
                accessibilityLabel={'Gols de ' + name}
                value={scores[i]}
                onChangeText={(text) =>
                  setScores((old) => old.map((n, j) => (j === i ? text : n)))
                }
              />
            </View>
          ))}
          {!!warning && (
            <Text accessibilityRole="alert" style={s.error}>
              {warning}
            </Text>
          )}
          <View style={s.row}>
            <Pick label="Salvar placar" active press={submit} />
            <Pick label="Cancelar" press={() => setEditing(false)} />
          </View>
        </View>
      ) : (
        <View style={s.row}>
          <Pick
            label={value ? 'Corrigir' : 'Registrar'}
            hint={'Placar de ' + match}
            press={start}
          />
          {value && (
            <Pick label="Reabrir" hint={'Reabrir ' + match} press={remove} />
          )}
        </View>
      )}
    </View>
  );
}

export default function Rounds({ teams }) {
  const [scores, setScores] = useState({}),
    [previous, setPrevious] = useState(null);
  const [aliases, setAliases] = useState(teams.map(() => '')),
    [homeAway, setHomeAway] = useState(false);
  const [filter, setFilter] = useState('Todas'),
    [team, setTeam] = useState(0);
  const [warning, setWarning] = useState(''),
    [reset, setReset] = useState(false);
  const [custom, setCustom] = useState(false);
  const names = aliases.map((name, i) =>
    name.trim() ? 'T' + (i + 1) + ' · ' + name.trim() : 'Time ' + (i + 1),
  );
  const games = fixtures(teams.length, homeAway),
    table = standings(teams.length, games, scores);
  const schedule = rounds(teams.length, games, scores, team, filter);
  const played = games.filter((g) => scores[g.key]).length;
  const next = games.find((g) => !scores[g.key]);
  const locked = Object.keys(scores).length > 0;
  function change(nextScores) {
    setPrevious(scores);
    setScores(nextScores);
    setReset(false);
  }
  async function share(text) {
    setWarning('');
    try {
      await Share.share({ message: text });
    } catch {
      setWarning('Compartilhamento indisponível. Tente novamente.');
    }
  }
  return (
    <View style={s.card}>
      <Text accessibilityRole="header" style={s.heading}>
        Campeonato
      </Text>
      <Text style={s.body}>
        Todas as equipes se enfrentam. Os resultados ficam na sessão e serão
        apagados se você trocar a escalação.
      </Text>
      <View style={s.row}>
        <Pick
          label="Só ida"
          disabled={locked}
          active={!homeAway}
          press={() => {
            if (!locked) {
              setHomeAway(false);
              setPrevious(null);
            }
          }}
        />
        <Pick
          label="Ida e volta"
          disabled={locked}
          active={homeAway}
          press={() => {
            if (!locked) {
              setHomeAway(true);
              setPrevious(null);
            }
          }}
        />
        <Pick
          label="Nomes dos times"
          active={custom}
          press={() => setCustom(!custom)}
        />
      </View>
      {locked && (
        <Text style={s.body}>Para alterar o formato, limpe os resultados.</Text>
      )}
      {custom &&
        aliases.map((alias, i) => (
          <View key={i} style={s.row}>
            <Text style={s.label}>Time {i + 1}</Text>
            <TextInput
              value={alias}
              style={s.input}
              accessibilityLabel={'Apelido do time ' + (i + 1)}
              placeholder="Apelido"
              placeholderTextColor="#49615b"
              maxLength={26}
              onChangeText={(value) =>
                setAliases((old) => old.map((a, j) => (i === j ? value : a)))
              }
            />
          </View>
        ))}
      <Text style={s.heading} accessibilityRole="header">
        Classificação
      </Text>
      <Text style={s.body}>
        Vitória vale 3 pontos, empate vale 1. Desempate por saldo e depois gols
        marcados. Empates completos seguem a ordem dos times.
      </Text>
      {table.map((row, i) => (
        <View key={row.number} style={s.game}>
          <Text style={s.title}>
            {i + 1}. {names[row.number - 1]} · {row.points} pts
          </Text>
          <Text style={s.body}>
            {row.played} jogos · {row.won}V · {row.tied}E · {row.lost}D
          </Text>
          <Text style={s.body}>
            {row.goals} gols a favor · {row.against} contra · saldo{' '}
            {row.balance}
          </Text>
        </View>
      ))}
      <Text style={s.title} accessibilityLiveRegion="polite">
        {played} de {games.length} partidas disputadas
      </Text>
      <Text style={s.body}>
        {next
          ? 'A seguir, ' + names[next.home - 1] + ' × ' + names[next.away - 1]
          : 'Campeonato encerrado.'}
      </Text>
      <View style={s.row}>
        <Pick
          label="Compartilhar tabela"
          press={() => share(textTable(table, games, scores, names))}
        />
        <Pick
          label="Compartilhar escalação"
          press={() =>
            share(
              teams
                .map(
                  (t, i) =>
                    names[i] + ' · ' + t.players.map((p) => p.name).join(', '),
                )
                .join('\n'),
            )
          }
        />
      </View>
      {!!warning && (
        <Text accessibilityRole="alert" style={s.error}>
          {warning}
        </Text>
      )}
      <Text accessibilityRole="header" style={s.heading}>
        Partidas
      </Text>
      {previous && (
        <Pick
          label="Desfazer último placar"
          press={() => {
            setScores(previous);
            setPrevious(null);
            setReset(false);
          }}
        />
      )}
      <View style={s.row}>
        {['Todas', 'Pendentes', 'Disputadas'].map((f) => (
          <Pick
            key={f}
            label={f}
            active={filter === f}
            press={() => setFilter(f)}
          />
        ))}
      </View>
      <View style={s.row}>
        {['Geral', ...names].map((v, i) => (
          <Pick
            key={i}
            label={v}
            active={team === i}
            press={() => setTeam(i)}
          />
        ))}
      </View>
      {!schedule.length && (
        <Text style={s.body}>Sem jogos para essa seleção.</Text>
      )}
      {schedule.map((r) => (
        <View key={r.number}>
          <Text accessibilityRole="header" style={s.heading}>
            Rodada {r.number}
          </Text>
          {!!r.bye && <Text style={s.body}>Folga de {names[r.bye - 1]}</Text>}
          {r.games.map((game) => (
            <Score
              key={game.key}
              names={names}
              game={game}
              value={scores[game.key]}
              save={(score) => change({ ...scores, [game.key]: score })}
              remove={() => {
                const changed = { ...scores };
                delete changed[game.key];
                change(changed);
              }}
            />
          ))}
        </View>
      ))}
      {locked &&
        (reset ? (
          <View>
            <Text style={s.title}>
              Apagar todos os resultados, inclusive os ocultos?
            </Text>
            <View style={s.row}>
              <Pick label="Manter placares" press={() => setReset(false)} />
              <Pick label="Confirmar limpeza" press={() => change({})} />
            </View>
          </View>
        ) : (
          <Pick label="Limpar placares" press={() => setReset(true)} />
        ))}
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: '#F7FAF7', padding: 16, borderRadius: 22 },
  heading: {
    fontSize: 20,
    color: '#153B32',
    fontWeight: '800',
    marginVertical: 10,
  },
  title: {
    fontSize: 16,
    color: '#153B32',
    fontWeight: '700',
    marginVertical: 6,
  },
  body: { color: '#38524C', fontSize: 14, marginVertical: 4 },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginVertical: 5,
  },
  button: {
    minHeight: 44,
    backgroundColor: '#DAEAE2',
    borderRadius: 11,
    padding: 10,
    margin: 3,
    justifyContent: 'center',
    maxWidth: '96%',
  },
  label: { fontSize: 14, fontWeight: '600', color: '#153B32' },
  active: { backgroundColor: '#1B5347' },
  light: { color: 'white' },
  faded: { opacity: 0.6 },
  game: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#CEE1D6' },
  fill: { flex: 1, color: '#153B32', fontWeight: '600', fontSize: 15 },
  error: { color: '#90322D' },
  input: {
    flex: 1,
    minHeight: 46,
    marginLeft: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#E4EEE8',
    fontSize: 16,
    color: '#143A31',
  },
  number: {
    minHeight: 46,
    minWidth: 78,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#E0EEE5',
    fontSize: 17,
    color: '#143A31',
  },
});
