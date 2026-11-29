# Plano até 21/12/2026 (decisão do utilizador, 28/11)
Regra: depois dos vídeos em curso (Sukuna, Toji, Nanami, Pain), adaptar os próximos conforme o resultado; se não houver bons resultados até 21/12, mudar de nicho.
## Estado de partida (28/11, API)
Canal: 12 inscritos, 1 910 views totais, 10 vídeos. Luffy 787 e Saitama 473 a subir por "vídeos relacionados"; Killua 329, JoJo 183; Sukuna 53 (5 d), Toji 3 (1 d); Nanami e Pain em privado.
## O que conta como "bom resultado" (proposta, o utilizador decide; ⚠ limiares meus, não validados)
- Um vídeo com >= 5 000 views em 7 dias OU >= 10 000 impressões em 48 h com CTR >= 5 %.
- Inscritos: >= 50 até 21/12 (hoje 12).
- Retenção média >= 35 % nos vídeos com >= 300 views (Luffy: 31,8 %).
## Pontos de decisão
| Data | O que ver | Decisão |
|---|---|---|
| 1/12 | Toji 4 dias; Nanami/Pain se publicados | ajustar tema/título/thumbnail do próximo |
| 8/12 | 2 a 3 vídeos novos com 7 dias; radar semanal | manter ou trocar de franquia dentro do nicho |
| 15/12 | tendência de inscritos e impressões; catálogo antigo | decidir se prepara plano B |
| 21/12 | todos os critérios acima | manter nicho ou mudar |
## Aviso sobre monetização (⚠)
Meta 1 000 inscritos + 4 000 h de visualização até 1/2/2027. Com ~2,5 min de média por view são ~96 000 views. Hoje o canal tem 1 910. Só um boom grande chega lá; 21/12 é um ponto de decisão do nicho, não a prova de que a meta é alcançável.
## Plano B (se mudar de nicho): preparar antes de 21/12
Ferramentas: tools/radar.py e tools/radar_saude.py (outliers de canais pequenos), gap_scan; critério: canais com <= 5 mil inscritos e vídeos >= 10x os inscritos nos últimos 28 dias, produção reaproveitável (stickman, voz Iapetus, pipeline da Ifsuperhero).

## Atualização 28/11: anime vs "what if" geral (radar_saude, snapshot 28/11; ⚠ viés de sobrevivência; classificação por palavras-chave; amostra pequena)
| Semana de publicação | Anime: vídeos / mediana / >= 50 mil | Outros what-if: vídeos / mediana / >= 50 mil |
|---|---|---|
| 2/11 | 41 / 2 576 / 9 | 14 / 87 781 / 10 |
| 9/11 | 61 / 901 / 3 | 20 / 16 974 / 6 |
| 16/11 | 52 / 1 258 / 5 | 11 / 5 592 / 2 |
| 23/11 | 42 / 160 / 0 | 10 / 448 / 0 |
Leitura: nos what-if gerais a mediana e a taxa de hits são maiores em todas as semanas; no anime há muitos vídeos de micro-canais (cópias), o que baixa a mediana (saturação). Maiores sinais fora do anime estrito, em canais pequenos: IfDatTrue (plantas num apocalipse zombie, 377 mil com 7,4 mil inscritos), Powers Unleashed (Pokémon, 140 mil com 1,15 mil), Sir Ifalot ("1% as strong as Saitama", 117 mil com 528), Stick Knows (superpoderes infinitos, 192 mil com 4,2 mil), Reality Glitch (deus deste mundo, 175 mil com 3,8 mil).
Proposta: não esperar até 21/12 para testar; alternar anime com 1 a 2 vídeos "what if" geral (mesmo pipeline) antes do ponto de decisão.

## Candidatos "what if" geral (pesquisa 28/11; vídeos 4-20 min dos últimos 28 dias; ⚠ viés de sobrevivência)
| Arquétipo | Vídeos | Mediana | >= 20 mil | Melhores (views / inscritos do canal) |
|---|---|---|---|---|
| Sobrevivência (apocalipse zombie + regra) | 50 | 16 157 | 24 | IfDatTrue plantas 383 mil / 7,5 mil; The What If Files "infinite IQ" 226 mil / 379; Stupid Dupid "crush" 384 mil / 34 mil; Puck Pukish "crush zombie" 304 mil / 4,4 mil |
| Pokémon na vida real | 15 | 8 027 | 5 | LegendBro 181 mil e 143 mil / 3,45 mil; Powers Unleashed 147 mil / 1,19 mil |
| Poder genérico (ler mentes, superpoderes) | 45 | 282 | 14 | The If Lab "read minds" 814 mil / 1,65 mil; Stupid Dupid 285 mil / 34 mil; Stick Knows 194 mil / 4,2 mil |
| Multiplicador x100 | 15 | 362 | 3 | Slot Studio "punch twice as strong" 564 mil / 4,6 mil; If Then Tales 280 mil / 6 mil |
| Fração "1% as strong as X" | 7 | 38 | 2 | Sir Ifalot 124 mil / 557 (n=1) |
Padrão a testar: vários dos maiores têm "crush" no título (Stupid Dupid, Puck Pukish, Jeremy Bearimy 2 M).
## Plano de teste (sem A/B de thumbnail), intercalado com o anime para controlar o efeito do tempo
Nanami 29/11, geral 1 1/12, Pain 3/12, geral 2 5/12, geral 3 7/12, leitura aos 7 dias até 14/12; decisão em 21/12.
Métricas por vídeo: impressões e CTR às 1 h/3-4 h/24 h, views aos 7 dias, retenção aos 60 s, inscritos. Regra: comparar com os limiares da secção "bom resultado".

## Critérios de escolha dos "what if" gerais (28/11; pontuação 0-2 por critério, máx. 12; ⚠ limiares meus, não validados)
C1 Prova em canais pequenos: vídeos >= 100 mil de canais <= 10 mil inscritos (>= 3 = 2; 1-2 = 1; 0 = 0).
C2 Dispersão: canais distintos com esses hits (>= 3 = 2; 2 = 1; 1 = 0).
C3 Taxa de hits: % de vídeos >= 20 mil (>= 40 % = 2; 25-40 % = 1; < 25 % = 0).
C4 Saturação por micro-cópias: mediana de views (>= 5 mil = 2; 1-5 mil = 1; < 1 mil = 0).
C5 Risco de IP (sem IP = 2; IP de anime/jogo = 1).
C6 Encaixe de produção (stickman + regra + escalada).
| Arquétipo | n | Mediana | >= 20 mil | Hits >= 100 mil, canais <= 10 mil (vídeos / canais) | C1 | C2 | C3 | C4 | C5 | C6 | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sobrevivência (zombie + regra) | 50 | 16 160 | 48 % | 7 / 5 | 2 | 2 | 2 | 2 | 2 | 2 | 12 |
| Poder genérico | 95 | 955 | 30 % | 9 / 7 | 2 | 2 | 1 | 0 | 2 | 2 | 9 |
| Pokémon na vida real | 15 | 8 207 | 33 % | 3 / 2 | 2 | 1 | 1 | 2 | 1 | 1 | 8 |
| Multiplicador x100 | 15 | 362 | 20 % | 3 / 3 | 2 | 2 | 0 | 0 | 2 | 1 | 7 |
| Fração "1 % as strong" | 7 | 38 | 28 % | 1 / 1 | 1 | 0 | 1 | 0 | 1 | 2 | 5 (n pequeno) |
Escolha dentro do arquétipo: regra concreta no título (ex.: "only had X"), escalada de risco, molde do título igual aos vizinhos que renderam, thumbnail com um elemento de perigo legível.
Ordem proposta dos 3 testes: 1) sobrevivência, 2) poder genérico, 3) Pokémon (reserva: x100).

## Descoberta 28/11 (capturas do utilizador + API): "stat infinito + situação" em estilo stickman
- IFNation (26,5 mil inscritos, 45 vídeos, 12,8 M views; publica ~2 por dia): Infinite Aura 1,17 M (5 d), Infinite IQ in a Doomsday Bunker 938 mil (1 d), Card Never Declined 859 mil, Reborn as Your Ex's Baby 651 mil, 500 Charisma in Prison 270 mil, Infinite IQ After a Plane Crash 461 mil. 8 dos últimos 14 vídeos >= 100 mil.
- DOOMPERK (26,3 mil inscritos, canal criado a 19/10/2026, 43 vídeos, 9,47 M views em ~40 dias): Infinite IQ in PRISON 1,63 M, on a Deserted ISLAND 1,76 M, in the Army 722 mil, rates 1 to 10 649 mil, ADMIN COMMANDS 466 mil; os de anime rendem menos (Saitama trained you 488 mil, Domain Expansion 28 mil, Gojo trained me 4,5 mil).
- Outros: ConChaser "See Everyone's IQ" 3,3 M, Ifinite "How Long Everyone Has Left" 1,9 M, IFopposite "Infinite IQ at School" 567 mil e "Kindergarten" 452 mil, The What If Files "Infinite IQ During a Zombie Outbreak" 226 mil com 379 inscritos.
- Padrão: [stat infinito ou poder simples] + [situação social/limite] (prisão, escola, ilha, exército, bunker, crush, chefe, mãe); 10-20 min; protagonista de casaco colorido e cabeça redonda preta (estilo próximo do nosso); miniaturas com citação entre aspas ("you're fired.", "you made WIFI?!") e linha de luz entre as personagens.
- Saturação: IQ já feito em prisão, ilha, exército, escola, jardim de infância, bunker, acidente de avião, Idade da Pedra, assalto a banco, FBI, apocalipse zombie. Escolher situações ainda não feitas e verificar duplicados antes de produzir.
- Pontuação pelos critérios gerais: C1 2, C2 2, C3 2 (8/14 do IFNation >= 100 mil), C4 2, C5 2 (sem IP), C6 2 = 12/12, igual à sobrevivência. Ordem proposta dos testes gerais: 1) stat infinito + situação nova, 2) sobrevivência, 3) poder genérico (Pokémon e x100 de reserva).

## Crescimento mais rápido (API 29/11; ⚠ idade = data de criação do canal; viés de sobrevivência)
Canais (inscritos/dia, views/dia): Born in Lore 1 825 / 401 mil (12 vídeos, 12,8 M); Zack Mils 1 754 / 241 mil (17 vídeos, 6,3 M, criado 02/11); Lullorin 985 / 243 mil; E Se? 993 / 205 mil; WhatWouldYouDo 860 / 313 mil (44 vídeos em 15 dias); DOOMPERK 646 / 233 mil; Real Aside 355 / 230 mil (8,5 mil inscritos, 5,5 M); StickMania 320 / 163 mil.
Vídeos (views/dia): IFNation Infinite IQ in a Doomsday Bunker 604 mil/dia (1,21 M em 2 dias); Born in Lore Ghost 514 mil/dia (5,58 M em 11 dias); IFNation Infinite Aura 204 mil/dia; IFNation Reborn as Your Ex's Baby 179 mil/dia; Real Aside Reborn as Your Biggest Hater's Baby 146 mil/dia (3,4 dias); Zack Mils Crush Became Your Stepsister 146 mil/dia (4,5 dias).

## Nicho "Born in Lore" (born as/in personagem de jogo): imitadores pequenos (pesquisa 29/11, 15 consultas, 75 dias, 282 vídeos "born as/in" em 195 canais; ⚠ viés de sobrevivência)
Só o Born in Lore passa 100 mil com vídeos de jogo (Ghost/CoD 5,58 M; mediana 592 mil; 58 mil inscritos; criado 28/10). Melhores imitadores de jogo: Lore Of Life (762 inscritos, criado 13/11) Doomslayer 85 mil; BornDark (25 mil) Michael Myers 74 mil; Dark Spartanz (9,9 mil) Zeus 64 mil; P1_Lore (1,75 mil) Dutch 53 mil; Born in Fiction (392) Doctor Doom 31 mil; Born Instead (118) Big Smoke 14 mil; Not My Quest (98) Tommy Vercetti 11 mil; Age Of Canon (496) "Born as Jason Duval | GTA 6" 6 mil (já existe um GTA 6 pequeno). A grande maioria dos 195 canais tem < 5 mil views no melhor vídeo.
Fora de jogos, os "reborn" têm vários casos: OTHERWISE (5,8 mil inscritos) "Reborn With All Your Memories" 948 mil; Real Aside "Reborn as Your Own Little Brother" 352 mil; What If Kai (480) "Reborn as Your Bully's Baby" 71 mil; Ifyonder (1,6 mil) "Born Into a Family of Superheroes" 107 mil.
Leitura: o nicho de jogos é "o vencedor leva quase tudo" (um canal grande e muitos imitadores sem tração); o reborn tem mais casos de sucesso em canais pequenos.

## Decisão 29/11: "vamos de born". Subnicho "Reborn/Born as [relação]'s baby" (pesquisa 29/11, 6 consultas, 120 dias, 99 vídeos reborn/baby; ⚠ viés de sobrevivência)
Hits: Real Aside 1,02 M / 683 mil / 520 mil / 492 mil / 352 mil / 300 mil / 184 mil; OTHERWISE 948 mil (Reborn With All Your Memories); IFNation 710 mil (Ex's Baby); Little Loop 185 mil (Teacher's Baby); Ifable 178 mil (Crush's Baby); Whiffle 114 mil / 89 mil / 73 mil; Wild Card you 104 mil / 89 mil; Stupid Dupid 85 mil; What If Kai 71 mil. Mais de 10 canais com >= 70 mil: não é "o vencedor leva tudo".
Ranhuras: crush 15 vídeos (melhor 178 mil), teacher 9 (185 mil), best friend 9 (13 mil), boss 7 (89 mil), ex 6 (710 mil), bully 5 (71 mil), principal 2 (184 mil), mom 2, stepmom 1, rival 1 (428 views); livres: landlord, neighbor, coach, doctor, enemy (0 vídeos).
Títulos livres (rank_titles 73 cada, ⚠): Enemy's / Rival's / Landlord's / Neighbor's / Coach's / Doctor's Baby.

## Definição do nicho (29/11)
- Nicho: histórias "What if" animadas, em inglês, 8 a 14 min, narradas em 2.ª pessoa ("tu").
- Subnicho: "Born/Reborn": nasces ou renasces como outra pessoa/personagem (segunda vida).
- Micronicho (1.ª série): "What If You Were Reborn as [pessoa da tua vida]'s Baby?", com mente adulta num bebé; ranhura variável = a pessoa (enemy, rival, landlord, neighbor, coach, doctor...).
- Fora por agora (guardados): poderes de anime, stat infinito (IQ/aura), crush, Born as personagem de jogo/anime (Born in Lore).
- Público provável (⚠ inferido dos títulos, não medido): adolescentes e jovens adultos.

## 29/11 (tarde): o utilizador volta ao nicho de jogos (Born in Lore): "mediana muito alta, 11 vídeos"
Pedidos de personagem nos comentários do Born in Lore (2 753 comentários, 14 vídeos): Ghost 87 (feito), Doom 82 (feito), Marston 71 (feito), Niko 70, Leon 70, Franklin 52, Jin Sakai 32-42, Dante 41, Joel 40, Jason (GTA 6) 40, Trevor 39, Michael 30, Hollow Knight 29, Price 29, Gordon Freeman 24.
Concorrência por personagem (imitadores, 90 dias; top de views): Niko 14 / 55 mil (Birth Quest, 566 inscritos); Leon 23 / 9 mil; Franklin 17 / 146 mil (Everlived, 791 inscritos, criado 27/10) e 65 mil (Oopzay, 361); Jin Sakai 22 / 367; Dante 9 / 2 mil; Trevor 14 / 90 mil (Age Of Canon, 496) e 36 mil; Michael 4 / 1,2 mil; Hollow Knight 4 / 558; Price 16 / 7 mil; Freeman 1 / 89. Born in Lore ainda não fez nenhum destes.
Leitura: só os protagonistas de GTA têm imitadores com 55-146 mil (canais de 361 a 791 inscritos, criados há 3 a 5 semanas, 6 a 25 dias de vida); os outros ficam abaixo de 10 mil mesmo com muitos pedidos. As cópias recentes vão a menos (ver "teacher's baby"). Michael De Santa: 4 imitadores e 1,2 mil no melhor (pouca prova de procura).

## PLANO CONGELADO (29/11, decisão do utilizador: "A e C")
Série "bebé com mente de adulto", sempre em inglês, 8 a 14 min, 2.ª pessoa, estrutura Born in Lore (prólogo + capítulos numerados com a idade a subir), título no molde dos hits.
- A) "What If You Were Reborn as Your [pessoa]'s Baby?" com ranhura livre (Enemy, Landlord, Neighbor, Coach, Doctor).
- C) "What If You Were … but Understood Everything?" (cenário: orphanage, stuck in the past, switched at birth, etc.; escolher cenários ainda não feitos).
- Alternar A e C; B (pessoa de poder, estilo Whiffle) só ocasional. Jogos e GTA 6: fora (GTA 6 só como experiência pontual se o utilizador pedir).
- Critério para continuar/cortar (⚠ proposto): >= 5 mil views em 7 dias por vídeo; julgar o subnicho só com 10-15 vídeos.
- Verificar duplicados antes de cada título (quota da API renova às 08:00 UTC).
- Pendente: estilo visual (B cinema vs A pastel) à espera da aprovação do teste de movimentos; Nanami e Pain em privado; resultados do Toji e do Sukuna no Studio.
