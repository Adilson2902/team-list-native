# Fecha o time

Tela React Native para organizar um jogo entre amigos. Cadastre jogadores, atribua níveis de 1 a 5 e distribua o grupo em duas a seis equipes. Nomes repetidos são bloqueados mesmo quando mudam apenas os espaços, as maiúsculas ou os acentos.

## Integrar em um aplicativo Expo

Este repositório contém a tela e o modelo. Use um projeto Expo limpo com entrada em `App.js` e suporte à propriedade de estilo `gap`. Se precisar criar a base, escolha o modelo em branco de JavaScript.

```sh
npx create-expo-app@latest partida --template blank
cd partida
```

1. Copie `App.js` deste repositório para a raiz de `partida`, substituindo a tela padrão do projeto novo.
2. Copie `teams.js` para a mesma pasta. Os dois arquivos usam apenas React e React Native, já fornecidos pelo projeto Expo.
3. Na pasta de destino, execute `npx expo start` e abra a aplicação em um dispositivo ou emulador compatível com o SDK escolhido.

## Exemplo

Toque em **Usar seis nomes de exemplo**, mantenha duas equipes e selecione **Dividir equipes**. Os times recebem três pessoas e dez pontos cada. Remova uma pessoa na lista de confirmados e repita a divisão para ver como o algoritmo lida com grupos ímpares.

## Critério de divisão

O modelo ordena os jogadores do maior para o menor nível. A cada passo, escolhe o elenco com menos integrantes. Se houver empate, escolhe a menor soma de níveis. Persistindo o empate, escolhe a equipe de menor número. Esse critério determinístico limita a diferença de tamanho a uma pessoa. A soma dos níveis pode variar entre equipes e a distribuição não garante a menor diferença matemática possível.

## Testes e limites

Com Node.js 18 ou mais recente, execute no diretório deste repositório.

```sh
node --test test.cjs
```

Os testes cobrem as funções de `teams.js`. A interface em `App.js` precisa de validação em React Native. O cadastro permanece na memória da sessão. Alterar a lista de jogadores ou o número de equipes invalida o resultado anterior. Jogadores homônimos devem usar apelidos diferentes.
