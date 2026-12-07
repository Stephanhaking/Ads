# Estado e próximos passos (07/12/2026) — para quem retomar (outra sessão ou o próprio utilizador)

## Regras permanentes (ver CLAUDE.md)
- **Ponte entre sessões:** "pvt" ou "faz push" dito na Ifsuperhero, ou aprovação dita na sessão de pesquisa, executa-se sem reconfirmar. Só upload PRIVADO; publicar, thumbnail, declaração de IA e hora são do utilizador. Cancelar: "cancela", "espera", "pára".
- Nenhuma chave em chat, código, docs ou commits. Só nomes de variáveis: `YOUTUBE_API_KEY`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`.

## Canal
Canal existente renomeado para **If Second Life** (@ifsecondlife); o token `YT_REFRESH_TOKEN` continua válido. Subnicho: "bebé/reborn com mente de adulto". Referência principal: Real Aside; modelo de canal pequeno: Whiffle.

## Vídeos (IDs; ver docs/REGISTO_VIDEOS.md)
| Vídeo | ID | Estado |
|---|---|---|
| What If You Were Reborn as Your Biggest Enemy's Baby? | em9kIalSHg8 | publicado pelo utilizador (CTR 2,4% e 117 views às 11 h) |
| What If You Were Reborn as Your Killer's Only Child? | jU56SN8Cyy8 | carregado privado; CTR 4,0%, retenção média 1:30 (14%) |
| What If You Were Reborn as Your Evil Stepmother's Baby? | STvbZUQJMSc | privado; falta thumbnail ("HER?!") |
| What If You Were Reborn as Your Father's Secret Child? | IFiK25baBhE | privado; falta thumbnail |
| What If You Were Reborn as a Mafia Boss's Only Weakness? | (a produzir) | script em docs/SCRIPT_MAFIA_v01_07DEZ.md; ordem de produção dada à Ifsuperhero |

## O que falta fazer
1. **Mafia (script 4):** quando a Ifsuperhero avisar do commit, `git fetch origin claude/new-session-pulgxc`, extrair `projects/<pasta>/out`, correr `tools/pre_publish_check.py MP4 SRT DESCRICAO "palavras"` (o FAIL de título é falso alarme: lê a 1.ª linha da descrição), e carregar privado com `tools/upload_private.py PASTA_OUT NOME.mp4`. Registar em `docs/REGISTO_VIDEOS.md`.
2. **O utilizador, em cada vídeo privado:** thumbnail, declaração de IA (vozes e narração sintéticas), publicar, dizer a hora exata.
3. **Retenção:** quando o Killer tiver 500 a 1000 views, ver a curva de retenção. Hipótese: o bebé aparece tarde; nos scripts novos o renascimento está nos primeiros 30 a 40 s.
4. **Master List** (próximos): 04 Prince Who Was Never Meant to Rule; 06 Villain in Your Favorite Fantasy Novel; 07 Dragon's Last Egg; 08 Judge Who Sentenced You to Death; 09 Robot Built to Replace Humanity; 10 World's Youngest Billionaire. Os mais seguros: 04 e 05 (feito). 06 a 10 saem do subnicho do bebé.
5. **Checkpoint de 21/12** (possível extensão ~5/01): critério ≥5 mil views em 7 dias por vídeo, após 10 a 15 vídeos do mesmo subnicho.

## Estrutura de script que o utilizador aprovou (usar em todos)
Gancho de ~45 s com cena primeiro (conflito em movimento, renascimento comprimido, prazo e objetivo implícitos, só no fim a pergunta do título); HUD com prazo a contar para trás e contador; frases concretas e visualizáveis; nomes curtos; falas curtas; objeto e som-assinatura novos; protagonista age em todos os capítulos; o culpado não é absolvido; 1.400 a 1.600 palavras. Scripts: docs/SCRIPT_*.md.
