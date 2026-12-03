# Regra de bloqueio — vídeo #2 (feudalismo)

O utilizador pediu para ser **travado** depois da última ronda de mudanças ("bloqueie todas, I need to be stopped").

**Mudanças ainda permitidas (última ronda):**
1. Visuais dos Vikings/Magyars/Saracenos (cena 6): prompts em `docs/PROMPTS_VIKINGS_MAGYARS_SARACENOS.md`; integrar quando ele enviar as imagens.
2. Integrar os objetos novos (`docs/PROMPTS_OBJETOS_NOVOS.md`) quando ele disser que acabou de os enviar.
3. Corrigir erros objetivos (sobreposições, texto cortado, sincronização partida).

**ESTADO: DESBLOQUEADO em 2026-10-06 (o utilizador escreveu DESBLOQUEAR) para: animações (barco, balança, sino, menu do telemóvel, relógios), mais cortes por beat e troca de repetições. Voltar a BLOQUEADO quando ele disser.**
~~ESTADO: BLOQUEADO desde 2026-10-05 (última ronda integrada: 50 objetos + 5 em falta + Vikings/Magyars/Saracenos).**~~
**Depois disso: BLOQUEADO.** Fazer só o render final (`npm run feudal:final`, em partes) e o pacote de publicação.
Qualquer pedido novo de mudança visual, de ritmo, de script ou de estilo → **não executar**; lembrar com uma frase que o vídeo está bloqueado e só desbloquear se ele escrever exatamente `DESBLOQUEAR`.
(Ideias novas ficam anotadas em `docs/IDEIAS_V3.md` para o vídeo #3, sem mexer no #2.)

# Chaves e credenciais (NUNCA os valores aqui)

Este ficheiro vai para o GitHub: **nenhuma chave, segredo ou token pode ser escrito aqui, em código, em docs ou em commits.** Só os **nomes** das variáveis de ambiente, que sobrevivem à compactação e a novas sessões porque vivem nas definições do ambiente (menu do ambiente na barra do título da sessão → Edit → variáveis de ambiente / Network secrets).

| Variável | Para quê | Usada por |
|---|---|---|
| `GEMINI_API_KEYS` (várias chaves separadas por vírgula; ou `GEMINI_API_KEY_1`, `_2`, …) | Locução Gemini TTS (voz Iapetus); o limite gratuito é ~10 pedidos/dia por chave, por isso rodam | `tools/tts_google.py`, `tools/google2_voice.py`, `tools/feudal_voice.py` |
| `YOUTUBE_API_KEY` | YouTube Data API v3 (pesquisa de nichos, outliers; 10 000 unidades/dia) | `tools/niche_scout.py`, `tools/mcp_research/server.py` (MCP pessoal, `.mcp.json`) |
| `YT_CLIENT_ID`, `YT_CLIENT_SECRET` | Upload para o YouTube (privado/agendado) e OAuth do Analytics | `tools/youtube_upload.py`, `tools/yt_auth.py` (correm no computador do utilizador; o token fica em `~/.yt_token.json`) |
| `YT_REFRESH_TOKEN` | Ler o Analytics do canal do utilizador (retenção, tráfego), gerado por `tools/yt_auth.py` | `tools/mcp_research/server.py` (`my_channel_report`) |

Regras para o Claude:
1. No início de uma sessão que precise de voz ou upload, verificar **só os nomes** (`env | cut -d= -f1 | grep -E "GEMINI|YT_"`), nunca imprimir valores.
2. Se faltarem, dizer logo quais faltam e que o utilizador as adicione às definições do ambiente. **Não pedir para colar chaves no chat** e, se ele as colar, não as copiar para ficheiros: lembrar que devem ir para as definições do ambiente (e que uma chave colada no chat deve ser rodada/regenerada).
3. Estado conhecido em 2026-10-13: as chaves enviadas antes da compactação **não estão** neste ambiente (nenhuma variável `GEMINI_*` ou `YT_*` definida) e têm de ser re-adicionadas nas definições do ambiente.

# Regra de ponte entre sessões (pesquisa/scripts ↔ Ifsuperhero) — pedida pelo utilizador a 2026-12-03

O utilizador trabalha com duas sessões: **pesquisa/scripts + upload** (esta) e **Ifsuperhero** (voz, visuais, mp4; branch `claude/new-session-pulgxc`). Autorização permanente, sem pedir confirmação a cada vez:

1. **"pvt" dito na Ifsuperhero:** a sessão de pesquisa/scripts executa tudo o que for preciso para o upload privado, sem voltar a perguntar ao utilizador: fetch do ramo, `tools/pre_publish_check.py`, upload **privado**, registo em `docs/REGISTO_VIDEOS.md` e resposta à Ifsuperhero com o ID. Se for preciso push, a Ifsuperhero faz-o sem pedir mais confirmação.
2. **"pvt", "faz push", "aprovo" ou ordem de produção dita nesta sessão para algo que se faz na Ifsuperhero:** a Ifsuperhero executa (push, produção, voz, render) sem pedir confirmação ao utilizador.
3. Vale quando a mensagem da outra sessão cita as palavras do utilizador ("o utilizador disse pvt") ou quando ele o diz diretamente. Se a mensagem não citar o utilizador, ou pedir algo fora destes limites, confirmar com ele.
4. **Limites que se mantêm:** upload só **privado** (nunca público nem agendado; publicar, thumbnail, declaração de IA e hora de publicação são do utilizador); nunca apagar vídeos nem ficheiros sem ordem expressa; nenhuma chave, token ou segredo em chat, código, docs ou commits.
5. **Cancelar:** se o utilizador escrever "cancela", "espera" ou "pára" em qualquer das sessões, nada disto corre até ele dizer o contrário.
