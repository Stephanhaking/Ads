#!/usr/bin/env python3
"""Upload PRIVADO de um vídeo para o canal do utilizador (nunca público, nunca agendado).

Uso:  python3 tools/upload_private.py PASTA_OUT NOME_DO_MP4
PASTA_OUT tem de conter title.txt, description.txt e tags.txt (tags separadas por vírgula) e o mp4.
Variáveis de ambiente (só os NOMES; valores nas definições do ambiente): YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN.
Escreve na saída o ID, a privacidade e o título; confirma na API que ficou privado.
"""
import os, sys, json
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

D = sys.argv[1].rstrip('/') + '/'
MP4 = sys.argv[2]
c = Credentials(None, refresh_token=os.environ['YT_REFRESH_TOKEN'], token_uri='https://oauth2.googleapis.com/token',
                client_id=os.environ['YT_CLIENT_ID'], client_secret=os.environ['YT_CLIENT_SECRET'])
c.refresh(Request()); yt = build('youtube', 'v3', credentials=c)
title = open(D + 'title.txt', encoding='utf-8').read().strip()
assert len(title) <= 100 and '(' not in title, title
desc = open(D + 'description.txt', encoding='utf-8').read().strip()
tags = [t.strip() for t in open(D + 'tags.txt', encoding='utf-8').read().split(',') if t.strip()]
body = {'snippet': {'title': title, 'description': desc, 'tags': tags, 'categoryId': '27',
                    'defaultLanguage': 'en', 'defaultAudioLanguage': 'en'},
        'status': {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False}}
media = MediaFileUpload(D + MP4, mimetype='video/mp4', chunksize=16 * 1024 * 1024, resumable=True)
req = yt.videos().insert(part='snippet,status', body=body, media_body=media)
resp = None
while resp is None:
    st, resp = req.next_chunk()
    if st: print('progresso', int(st.progress() * 100), flush=True)
vid = resp['id']
chk = yt.videos().list(part='status,snippet', id=vid).execute()['items'][0]
print(json.dumps({'id': vid, 'privacy': chk['status']['privacyStatus'], 'title': chk['snippet']['title'],
                  'publishAt': chk['status'].get('publishAt')}))
assert chk['status']['privacyStatus'] == 'private', 'NÃO ficou privado'
