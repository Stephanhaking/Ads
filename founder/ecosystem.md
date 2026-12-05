# O ecossistema The 1%

Documento de planeamento para o futuro. Nada aqui tem pressa: o plano é dominar o YouTube primeiro
e construir o resto quando houver audiência e receita (meta: ~100k USD/mês).

Última atualização: dezembro de 2026.

---

## A ideia numa frase

**Uma conta, um registo de pontos, quatro peças.** O Focus Layer *mede* o tempo, o Self-study dá
*o que fazer* com ele, o Networking liga *quem faz*, e The 1% é onde tudo *conta*.

```
          Focus Layer (computador, telemóvel)
          mede tempo de foco e bloqueia distrações
                         │  só totais, nunca o conteúdo
                         ▼
 Self-study ───────►  The 1%  ◄─────── Networking
 plano, sessões,     pontos, provas,   perfis com provas,
 revisão, tutor IA   temporadas, apostas   pods, oportunidades
```

Tudo partilha a mesma conta e o mesmo `ledger` (registo de pontos) que já existe no backend.
As fontes de pontos já previstas são: `self` (declarado), `proof` (revisto por outros membros),
`measured` (medido por máquina) e `penalty`.

---

## Estado atual (estimativa)

| Peça | Estado | O que já existe |
|---|---|---|
| The 1% | ~80% do produto, ~50% pronto a lançar | Ver README. Falta email, apagar conta, termos, alojamento, pagamentos |
| Networking | ~15% | Amigos, códigos de amigo, grupos, área "Network" |
| Focus Layer | 0% | Fonte `measured` no backend, Focus Lock com tempo no servidor |
| Self-study | 0% | O plano pessoal (objetivos, obstáculos, tempo disponível) é a base |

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

**Não é um sistema operativo.** É uma app leve que corre por cima do sistema.

### O que faz
- Regista o tempo em cada app ou site e classifica-o como foco, neutro ou distração. O membro pode
  corrigir a classificação.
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

## 3. Self-study (estudo autónomo)

Pode começar como uma secção dentro do The 1% e só mais tarde virar app separada.

### O que faz
- O membro escreve o que quer aprender ("Python em 3 meses", "inglês B2", "contabilidade básica")
  e o app monta um plano por semanas, com módulos e metas. Mesmo padrão do plano pessoal atual
  (Claude escreve, regras de reserva se a IA falhar).
- Sessões de estudo cronometradas. Com o Focus Layer ligado, contam como tempo verificado.
- Cartões de revisão com repetição espaçada.
- Tutor com IA: explica, faz perguntas, corrige respostas. Responde na língua do membro.
- Cada módulo concluído pode virar uma prova em The 1%, revista por outros membros.

### Ligação à fundação
Os percursos de estudo podem servir de porta de entrada para a escola técnica e a universidade da
fundação: o histórico verificado ajuda a decidir bolsas.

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
5. **Self-study** como secção do The 1%, depois app própria.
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
- Focus Layer: gratuito para todos ou parte do Pro?
- Networking: mensagens só entre amigos mútuos, ou também pedidos de contacto?
- Que países primeiro (lei das apostas e pagamentos muda muito de país para país)?
