# O ecossistema The 1%

Documento de planeamento para o futuro. Nada aqui tem pressa: o plano é dominar o YouTube primeiro
e construir o resto quando houver audiência e receita (meta: ~100k USD/mês).

Última atualização: dezembro de 2026.

---

## A ideia numa frase

**Uma conta, um registo de pontos, quatro peças.** O Focus Layer *mede* o tempo, o Self-study
*ensina* (um tutor que leva até especialista), o Networking liga *quem faz*, e The 1% é onde tudo *conta*.

```
          Focus Layer (computador, telemóvel)
          mede tempo de foco e bloqueia distrações
                         │  só totais, nunca o conteúdo
                         ▼
 Self-study ───────►  The 1%  ◄─────── Networking
 tutor ao vivo,      pontos, provas,   perfis com provas,
 tela, roadmap       temporadas, apostas   pods, oportunidades
```

Tudo partilha a mesma conta e o mesmo `ledger` (registo de pontos) que já existe no backend.
As fontes de pontos já previstas são: `self` (declarado), `proof` (revisto por outros membros),
`measured` (medido por máquina) e `penalty`.

---

## O ciclo que liga tudo

As peças não são apps soltas: cada uma alimenta as outras, e juntas respondem a três perguntas
sobre cada pessoa, em cada tema.

| Pergunta | Quem responde | Como |
|---|---|---|
| **Quanto sabe?** | Self-study (o tutor) | Mapa de conhecimento por tema, medido por diagnóstico, perguntas e projetos |
| **Quanto se dedicou?** | Focus Layer | Horas de foco reais por tema, medidas no computador e no telemóvel |
| **O que já provou?** | The 1% | Provas revistas por outros membros, temporadas, Verified 1% |

```
  aprende no tutor ──► tempo medido pelo Focus Layer ──► domínio sobe no mapa
        ▲                                                         │
        │                                                         ▼
  networking sugere ◄── perfil mostra horas + nível + provas ◄── projeto vira prova
  pessoas e pods
```

O resultado é um registo que ninguém mais tem, por exemplo:

> **Python: nível avançado (verificado) · 240 h de foco · 6 projetos aprovados pela comunidade**

Isto vale mais do que um certificado: mostra o que a pessoa sabe, quanto trabalhou para lá
chegar e o que já fez com isso. É também o que dá força ao networking e às oportunidades com
empresas.

---

## Estado atual (estimativa)

| Peça | Estado | O que já existe |
|---|---|---|
| The 1% | ~80% do produto, ~50% pronto a lançar | Ver README. Falta email, apagar conta, termos, alojamento, pagamentos |
| Networking | ~15% | Amigos, códigos de amigo, grupos, área "Network" |
| Focus Layer | 0% | Fonte `measured` no backend, Focus Lock com tempo no servidor |
| Self-study | ~45% | Separador "Learn" dentro da The 1%: tutor por texto, tela, mapa de conhecimento com esquecimento e revisões, níveis com projetos verificados, Claude para qualquer tema e um curso incluído. Falta a voz, mais cursos e as horas do Focus Layer |

---

## 1. The 1% (a app principal)

Já construído. O que falta antes de abrir a desconhecidos:

- Recuperar senha e verificar email (precisa de um serviço de email, ex.: Resend, Postmark).
- Apagar conta e exportar dados (GDPR na Europa, LGPD no Brasil).
- Termos de uso e política de privacidade.
- Alojamento: Postgres e domínio próprio.
- Pagamentos reais das apostas (Stripe) **com revisão legal**. 100% do dinheiro perdido vai para a
  caridade escolhida; a plataforma cobra uma taxa fixa.
- Notificações, instalar no telemóvel (PWA), desafios que mudam todas as semanas.

---

## 2. Focus Layer (o "OS")

**Não é um sistema operativo.** É uma app leve que corre por cima do sistema. Tem dois trabalhos:
**maximizar o foco** (bloquear distrações, sessões protegidas) e **medir as horas reais** que cada
pessoa dedica a cada tema.

### O que faz
- Regista o tempo em cada app ou site e classifica-o como foco, neutro ou distração. O membro pode
  corrigir a classificação.
- **Atribui o tempo de foco a um tema** (ex.: "Python", "o meu canal") a partir da app, do site ou
  da sessão do tutor que estava aberta. Assim sabe-se quantas horas cada pessoa dedica a cada tema.
- Durante um Focus Lock, bloqueia as distrações de verdade (apps e sites).
- Relatório do dia e da semana: "4h12 de foco, 38 min de distração, melhor hora: 9h–11h".
- Envia para The 1% **apenas totais** ("2h de foco em Craft hoje"), que entram como pontos `measured`.

### Privacidade (regra de ouro)
- Os dados detalhados ficam **só no dispositivo**. Nunca saem títulos de janelas, URLs ou capturas.
- O membro vê exatamente o que é enviado antes de ligar a sincronização.
- Pode desligar a qualquer momento sem perder a conta.

### Plataformas
| Plataforma | Viabilidade | Notas |
|---|---|---|
| Windows, Mac, Linux | Boa | Tauri (leve, multiplataforma). No Mac pede permissão de acessibilidade |
| Android | Boa | API de estatísticas de uso por app |
| iPhone | Difícil | Exige autorização especial da Apple (Screen Time / Family Controls). Fica para o fim |

### Anti-batota
- Tempo medido só conta se houver atividade real (teclado/rato) e a app em primeiro plano.
- Limite diário de pontos medidos, como já existe para os declarados.
- Assinatura dos envios pelo dispositivo, para não se poderem fabricar totais.

---

## 3. Self-study (o tutor)

**Não é um plano de estudo.** É um ambiente vivo onde a pessoa aprende o que quiser com um tutor de
IA, por conversa de voz em tempo real ou por texto, ao lado de uma **tela ilustrativa** onde o tutor
desenha, mostra e demonstra enquanto explica. O objetivo não é "completar um curso": é levar a
pessoa até **especialista** naquilo que escolheu.

### Como funciona uma sessão
- A pessoa diz o que quer dominar ("quero ser especialista em finanças pessoais", "quero
  programar jogos", "quero entender a geopolítica de África").
- O tutor **começa por diagnosticar** o nível com perguntas e pequenos exercícios, em vez de
  assumir que a pessoa parte do zero.
- Depois desenha a **roadmap até especialista**: de iniciante a competente, avançado e
  especialista, com o que significa dominar cada etapa.
- A partir daí é uma conversa: o tutor explica, pergunta, deixa a pessoa errar, corrige e
  ajusta o ritmo e o estilo à pessoa.
- A pessoa pode interromper a qualquer momento ("não percebi", "dá-me um exemplo de Moçambique",
  "desenha isso").

### A tela ilustrativa
Ao lado da conversa, uma tela que o tutor usa como um professor usa o quadro, só que melhor:
- **Diagramas e esquemas** que se constroem passo a passo enquanto o tutor fala.
- **Linhas do tempo, mapas, gráficos e fórmulas** para história, geografia, ciências e matemática.
- **Simulações interativas:** mexer num valor e ver o efeito (juros compostos, oferta e procura,
  física, circuitos).
- **Código que corre ali mesmo,** para quem aprende a programar.
- **O tutor aponta e anota** ("repara nesta parte"), e a pessoa também pode desenhar e escrever
  na tela para mostrar o que pensou.
- Cada tela fica guardada como uma página de apontamentos da sessão.

### Quanto a pessoa sabe: o mapa de conhecimento
O tutor não se limita a ensinar: **sabe quanto a pessoa sabe**, conceito a conceito.
- Cada tema é dividido em conceitos e competências (ex.: Python → variáveis, funções, classes,
  testes, desempenho…), ligados por pré-requisitos.
- Cada conceito tem um **nível de domínio**, que sobe com respostas certas sem ajuda, explicações
  por palavras próprias e projetos, e **desce com o tempo** se não for revisto (como a memória).
- O ponto de partida vem do diagnóstico inicial; depois ajusta-se a cada sessão.
- A pessoa vê o mapa: o que domina, o que está a meio, o que falta e o que está a esquecer.
- O tutor usa o mapa para decidir o que ensinar a seguir e o que rever.
- Os níveis altos (avançado, especialista) só ficam **verificados** com projetos aprovados pela
  comunidade no The 1%, para não depender só da avaliação da IA.

### Uma área própria para aprender
Cada pessoa tem o seu espaço de aprendizagem, que é dela e cresce com ela:
- Os temas que está a aprender, cada um com a sua roadmap e o seu mapa de conhecimento.
- Os apontamentos de todas as sessões (as telas guardadas), pesquisáveis.
- Os projetos feitos e o seu estado (em curso, entregue, aprovado).
- As revisões marcadas para hoje.
- As horas de foco dedicadas a cada tema, vindas do Focus Layer.
- O tutor lembra-se de tudo isto: retoma exatamente onde a pessoa parou.

### Porque é melhor do que estudar da forma convencional
O método segue o que a investigação sobre aprendizagem mostra que funciona, e que uma sala de aula
com 30 alunos não consegue dar a cada um:
- **Um tutor para cada pessoa.** O ensino individual é, de longe, o método mais eficaz que se
  conhece; até agora era caro demais para quase toda a gente.
- **Domínio antes de avançar.** Não se passa à etapa seguinte sem dominar a anterior, em vez de
  avançar porque o calendário mandou.
- **Perguntar em vez de despejar matéria.** O tutor faz a pessoa pensar e chegar lá
  (método socrático); ouvir passivamente ensina pouco.
- **Lembrar ativamente e rever no momento certo.** O tutor volta aos temas antigos pouco antes de
  a pessoa os esquecer (repetição espaçada) e mistura temas para treinar a escolha do método certo.
- **Prática deliberada com projetos reais.** Especialista é quem faz, não quem leu: cada etapa
  termina com um projeto real, avaliado pelo tutor.
- **Explicar por palavras próprias.** No fim de cada tema, a pessoa explica ao tutor o que
  aprendeu; se não consegue explicar, ainda não domina.
- **Ritmo e exemplos da pessoa.** Exemplos do país, da profissão e dos interesses dela, na língua
  dela.

### Ligação ao resto do ecossistema
- **The 1%:** cada etapa dominada e cada projeto viram provas, revistas por outros membros. Ser
  especialista passa a ser algo que se mostra, não que se diz.
- **Focus Layer:** o tempo de estudo com foco conta como pontos medidos.
- **Networking:** o perfil mostra as competências com o percurso e os projetos que as sustentam;
  quem está na mesma roadmap pode formar um pod de estudo.
- **Fundação:** o histórico de aprendizagem ajuda a decidir bolsas para a escola técnica e a
  universidade.

### Notas técnicas
- **Já feito (dez. 2026):** vive dentro da The 1% como separador "Learn" (texto + tela). O tutor só
  avalia as respostas; regras fixas mexem no domínio, e Avançado/Especialista exigem projetos
  aprovados por membros.
- O tutor é Claude, com ferramentas para desenhar na tela (diagramas, gráficos, simulações) em
  vez de só escrever texto.
- Voz em tempo real: reconhecimento e síntese de voz à volta do tutor, com respostas curtas e
  interrompíveis.
- Memória por pessoa: o que já domina, onde costuma errar, o que está para rever.
- O custo de IA por pessoa é o maior custo variável desta peça; controla-se com limites no plano
  gratuito, e o tutor ilimitado entra no Pro.
- Cuidado com erros do tutor: em temas sensíveis (saúde, direito, finanças) o tutor indica fontes
  e diz quando é preciso um profissional.

---

## 4. Networking

**A diferença:** no The 1% as pessoas conhecem-te pelo que provaste, não pelo que escreves sobre ti.

### Peças
1. **Perfil com provas:** histórico real (provas, desafios, temporadas, marcas, Verified 1%).
   Cada competência aparece ligada às provas que a sustentam.
2. **"Aberto a…":** parceiro de responsabilidade, sócio, colaborar num projeto, mentoria (dar ou
   receber), trabalho. Mais cidade ou país, para encontros presenciais.
3. **Sugestões de ligações:** objetivos parecidos, ritmo semelhante, áreas complementares
   ("tu editas vídeo, ele escreve guiões, ambos com 30+ dias de streak").
4. **Pods:** grupos de 4 a 6 pessoas que fazem a temporada juntas.
5. **Mensagens sem spam:** só entre amigos mútuos, ou com um pedido curto que se aceita ou recusa.
   Pedir contacto exige um histórico mínimo (ex.: 7 dias de check-in).
6. **Oportunidades (mais tarde):** empresas e recrutadores pagam para encontrar pessoas com
   histórico verificado, só entre quem ativou "aberto a trabalho".

### Regras
- Sem feed infinito: o networking serve para fazer coisas juntos, não para ver perfis.
- Sem pesquisa de pessoas por nome ou email (privacidade). Liga-se por código, feed, rankings,
  grupos e sugestões.

---

## Ordem recomendada

1. **Agora (fase YouTube):** página de lista de espera e links diretos para desafios nos vídeos.
   Junta inscritos desde já.
2. **Pré-lançamento:** o que falta no The 1% para abrir a desconhecidos (email, termos, alojamento).
3. **Lançamento:** The 1% + networking básico (perfil com provas, "aberto a…", mensagens entre amigos).
4. **Focus Layer no computador:** é o que torna os pontos difíceis de falsificar.
5. **Self-study:** primeiro o tutor por texto com a tela, depois a voz em tempo real.
6. **Focus Layer Android**, pods e sugestões de ligações.
7. **Oportunidades para empresas** (receita B2B) e Focus Layer iPhone.

---

## Receita e a fundação

- Pro (subscrição), taxa fixa nas apostas, coortes pagas, planos para empresas, perfis verificados
  para recrutadores, mentores, retiros.
- **15% da receita do app vai para a fundação.** O dinheiro das apostas perdidas vai 100% para a
  caridade escolhida pelo membro e nunca financia prémios.
- Prémios com valor real só com revisão legal por país e pagos por patrocinadores ou pela empresa.

---

## Custos (ordem de grandeza, a confirmar na altura)

Estimativas grosseiras para planear, não orçamentos:

- **Alojamento e serviços** (servidor, Postgres, email, armazenamento): baixo no início, cresce
  com os utilizadores.
- **IA** (planos, tutor): custo por utilizador ativo; controla-se com limites diários e no plano Pro.
- **Equipa:** a maior despesa. Para Focus Layer + Self-study em paralelo, pelo menos 2 a 3
  programadores e 1 designer.
- **Legal:** termos, privacidade, apostas e pagamentos em cada país onde se lançar.
- **Lojas de apps:** contas de programador da Apple e da Google.

---

## Decisões em aberto

- Self-study: secção do The 1% ou app separada desde o início?
- Self-study: que temas primeiro? (sugestão: os mesmos dos vídeos do YouTube, para levar a
  audiência direto do vídeo para o tutor)
- Focus Layer: gratuito para todos ou parte do Pro?
- Networking: mensagens só entre amigos mútuos, ou também pedidos de contacto?
- Que países primeiro (lei das apostas e pagamentos muda muito de país para país)?
