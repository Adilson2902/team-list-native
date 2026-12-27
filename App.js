import React, {useState} from "react";
import {
  KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, View,
} from "react-native";
import Rounds from "./Rounds";
import {addPlayer, removePlayer, splitTeams} from "./teams";

const example = [
  {name: "Rafa", level: 5}, {name: "Bia", level: 3},
  {name: "João", level: 4}, {name: "Mari", level: 2},
  {name: "Nina", level: 4}, {name: "Caio", level: 2},
];
const colors = ["#b6e9ba", "#b9dffa", "#ffe2a9", "#f5c8e4", "#d8cefc", "#b5e6e4"];

function Choice({values, current, select, label}) {
  return (
    <View style={s.choiceRow}>
      {values.map(value => (
        <Pressable
          key={value}
          accessibilityRole="button"
          accessibilityLabel={label + " " + value}
          accessibilityState={{selected: current === value}}
          onPress={() => select(value)}
          style={[s.choice, value === current && s.selected]}
        >
          <Text style={[s.choiceText, value === current && s.selectedText]}>{value}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Action({title, onPress, secondary = false, disabled = false}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{disabled}}
      disabled={disabled}
      onPress={onPress}
      style={({pressed}) => [
        s.action, secondary && s.secondary, (pressed || disabled) && s.faded,
      ]}
    >
      <Text style={s.actionText}>{title}</Text>
    </Pressable>
  );
}

export default function App() {
  const [players, setPlayers] = useState([]);
  const [name, setName] = useState("");
  const [level, setLevel] = useState(3);
  const [count, setCount] = useState(2);
  const [message, setMessage] = useState("");
  const [teams, setTeams] = useState([]);
  const missing = Math.max(0, count - players.length);

  function replaceRoster(next) {
    setPlayers(next);
    setTeams([]);
    setMessage("");
  }

  function add() {
    try {
      const next = addPlayer(players, name, level);
      replaceRoster(next);
      setName("");
    } catch (error) {
      setMessage(error.message);
    }
  }

  function group() {
    try {
      setTeams(splitTeams(players, count));
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#102a28" />
      <KeyboardAvoidingView style={s.grow} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
          <Text style={s.eyebrow}>DIA DE JOGO</Text>
          <Text style={s.title}>Fecha o time</Text>
          <Text style={s.lead}>Monte os elencos por nível de experiência.</Text>

          <View style={s.card}>
            <Text style={s.heading}>Quem vai jogar?</Text>
            <TextInput
              value={name}
              onChangeText={text => {setName(text); setMessage("");}}
              placeholder="Nome ou apelido"
              placeholderTextColor="#637674"
              accessibilityLabel="Nome ou apelido"
              maxLength={36}
              returnKeyType="done"
              onSubmitEditing={add}
              style={s.input}
            />
            <Text style={s.label}>Nível de jogo</Text>
            <Choice values={[1,2,3,4,5]} current={level} select={setLevel} label="Nível" />
            <View style={s.row}>
              <Text style={s.hint}>Iniciante</Text>
              <Text style={s.hint}>Experiente</Text>
            </View>
            {!!message && <Text accessibilityRole="alert" style={s.error}>{message}</Text>}
            <Action title="Adicionar jogador" onPress={add} />
            {!players.length && (
              <Action secondary title="Usar seis nomes de exemplo" onPress={() => replaceRoster(example)} />
            )}
          </View>

          <View style={s.card}>
            <Text style={s.heading}>Quantas equipes?</Text>
            <Choice values={[2,3,4,5,6]} current={count} label="Equipes" select={next => {
              setCount(next);
              setTeams([]);
            }} />
            {missing > 0 && (
              <Text style={s.hint}>{missing === 1 ? "Falta uma pessoa." : "Faltam " + missing + " pessoas."}</Text>
            )}
            <Action disabled={missing > 0} title="Dividir equipes" onPress={group} />
          </View>

          {!!teams.length && <Text style={s.section}>Escalação</Text>}
          {teams.map((team, index) => (
            <View key={team.number} style={[s.card, {backgroundColor: colors[index]}]}>
              <View style={s.row}>
                <Text style={s.heading}>Time {team.number}</Text>
                <Text style={s.score}>{team.points} pts</Text>
              </View>
              {team.players.map(p => (
                <View key={p.name} style={s.row}>
                  <Text style={s.player}>{p.name}</Text>
                  <Text style={s.label}>Nível {p.level}</Text>
                </View>
              ))}
            </View>
          ))}

          {!!teams.length && <Rounds teams={teams} />}

          {!!players.length && (
            <View style={s.card}>
              <Text style={s.heading}>Confirmados · {players.length}</Text>
              {players.map(player => (
                <View key={player.name} style={[s.row, s.entry]}>
                  <Text style={s.score}>{player.level}</Text>
                  <Text style={s.player}>{player.name}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={"Remover " + player.name}
                    onPress={() => replaceRoster(removePlayer(players, player.name))}
                    style={s.remove}
                  >
                    <Text style={s.error}>Remover</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
          <Text style={s.lead}>Os nomes ficam nesta sessão. Alterar os nomes ou o número de equipes limpa a escalação e os resultados.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {flex: 1, backgroundColor: "#102a28", paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0},
  grow: {flex: 1},
  page: {width:"100%", maxWidth: 640, alignSelf:"center", padding:18, paddingBottom:56, gap:12},
  eyebrow: {fontWeight:"800", letterSpacing:2.5, color:"#c0f49a", fontSize:12, marginTop:12},
  title: {color:"#f5fff8", fontSize:36, fontWeight:"800", letterSpacing:-1.8},
  lead: {fontSize:15, lineHeight:22, color:"#c0d6cf", marginBottom:6},
  card: {borderRadius:22, padding:18, backgroundColor:"#f7faf7", gap:12},
  heading: {fontSize:19, fontWeight:"800", color:"#17342f", letterSpacing:-0.5, flexShrink:1},
  section: {fontSize:22, fontWeight:"800", color:"#f5fff8", marginTop:6},
  label: {fontSize:14, color:"#34534f", fontWeight:"600"},
  hint: {color:"#49615b", fontSize:13},
  input: {fontSize:16, paddingVertical:12, paddingHorizontal:14, backgroundColor:"white", color:"#142824", borderRadius:12, borderWidth:1, borderColor:"#bacdc5"},
  choiceRow: {flexDirection:"row", gap:6},
  choice: {flex:1, alignItems:"center", justifyContent:"center", backgroundColor:"#e2ece7", minHeight:46, borderRadius:12},
  selected: {backgroundColor:"#184941"},
  choiceText: {fontSize:16, fontWeight:"700", color:"#184941"},
  selectedText: {color:"#f6fff9"},
  row: {flexDirection:"row", alignItems:"center", justifyContent:"space-between", gap:8},
  action: {minHeight:48, alignItems:"center", justifyContent:"center", padding:10, borderRadius:14, backgroundColor:"#b8ed83"},
  secondary: {backgroundColor:"#e2ece7"},
  faded: {opacity:.56},
  actionText: {fontSize:15, fontWeight:"800", textAlign:"center", color:"#12352b"},
  error: {color:"#9d342d", fontSize:14, fontWeight:"600"},
  entry: {borderTopWidth:1, borderColor:"#d6e3dc", paddingTop:6},
  player: {flex:1, fontSize:16, color:"#17342f", fontWeight:"600"},
  score: {fontWeight:"800", color:"#183e35", paddingHorizontal:10, paddingVertical:6, borderRadius:10, backgroundColor:"#ffffffb0"},
  remove: {minHeight:44, paddingHorizontal:4, justifyContent:"center"},
});
