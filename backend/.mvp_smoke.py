import os, json, threading, time, urllib.request, urllib.error
from contextlib import contextmanager, asynccontextmanager, nullcontext
from pathlib import Path
from unittest.mock import patch
import psycopg, uvicorn, jwt
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from app.main import app
from app.routers import auth, questionario, correlacao, indicadores_participativos, saneamento, distritos
from app import security
from seed import init_db, seed_questionario_demo as seed
conn = psycopg.connect(os.environ['DATABASE_URL'], row_factory=dict_row)
try:
    conn.execute('CREATE SCHEMA mvp_smoke_temporario')
    conn.execute('SET LOCAL search_path TO mvp_smoke_temporario, public')
    schema = init_db.read_schema()
    # Instala o schema anterior ao vinculo e grava um registro legado sem autor.
    conn.execute(schema.split('-- Novos envios')[0], prepare=False)
    for codigo,nome,*_ in seed.CONFIG:
        conn.execute("INSERT INTO territorio (id_territorial,nome,fonte,periodo) VALUES (%s,%s,'teste','2026')",(codigo,nome))
    payload = seed.gerar()[0].copy()
    payload['comentario'] = 'Comentario legado desconhecido'
    conn.execute("INSERT INTO resposta_questionario(id_territorial,versao_questionario,vinculo_territorial,respostas,comentario) VALUES (%s,2,%s,%s,%s)", (payload['id_territorial'],payload['vinculo_territorial'],Jsonb(payload['respostas']),payload['comentario']))
    for sql in [schema, init_db.read_schema(True), schema]: conn.execute(sql,prepare=False)
    assert conn.execute('SELECT id_usuario FROM resposta_questionario').fetchone()['id_usuario'] is None
    @contextmanager
    def cursor():
        with conn.transaction(), conn.cursor() as cur: yield cur
    for module in [auth,questionario,correlacao,indicadores_participativos,saneamento,distritos,security]: module.cursor=cursor
    @asynccontextmanager
    async def lifespan(app): yield
    app.router.lifespan_context=lifespan
    server=uvicorn.Server(uvicorn.Config(app,host='127.0.0.1',port=8765,log_level='error'))
    thread=threading.Thread(target=server.run,daemon=True); thread.start()
    for _ in range(100):
        if server.started: break
        time.sleep(.05)
    def request(path,data=None,token=None):
        headers={'Content-Type':'application/json'}
        if token: headers['Authorization']='Bearer '+token
        req=urllib.request.Request('http://127.0.0.1:8765'+path,data=json.dumps(data).encode() if data is not None else None,headers=headers)
        try: response=urllib.request.urlopen(req)
        except urllib.error.HTTPError as e: response=e
        return response.status,json.load(response)
    restricted=['/api/v1/correlacao','/api/v1/questionario','/api/v1/questionario/comentarios','/api/v1/questionario/indicadores?id_territorial=355030862','/api/v1/questionario/resumo-territorial']
    for path in restricted: assert request(path)[0]==401,path
    for path in ['/distritos','/indicadores','/api/v1/saneamento?escala=municipio']:
        assert request(path)[0]==200,path
    status,data=request('/auth/cadastro',{'nome':'Maria da Silva','email':'maria@example.com','senha':'teste-senha-123'})
    assert status==201,(status,data)
    token=data['access_token']; uid=data['usuario']['id_usuario']
    payload={k:payload[k] for k in ['id_territorial','versao_questionario','vinculo_territorial','respostas','comentario']}
    payload['comentario']='Comentario de teste'
    assert request('/api/v1/questionario',payload)[0]==401
    assert request('/api/v1/questionario',{**payload,'id_usuario':999},token)[0]==422
    status,data=request('/api/v1/questionario',payload,token)
    assert status==201,(status,data)
    assert conn.execute('SELECT id_usuario FROM resposta_questionario WHERE id=%s',(data['id'],)).fetchone()['id_usuario']==uid
    for path in restricted:
        status,data=request(path,token=token); assert status==200,(path,status,data)
    items=request('/api/v1/questionario/comentarios',token=token)[1]['itens']
    assert items[0]['autor_nome']=='Maria S.' and items[0]['autor_iniciais']=='MS',items
    assert items[1]['autor_iniciais']=='?' and items[1]['autor_nome'].startswith('Autor ')
    assert all(not {'email','senha','senha_hash','nome_autor','id_usuario'} & i.keys() for i in items)
    expired=jwt.encode({'sub':str(uid),'exp':1},security.JWT_SECRET,algorithm='HS256')
    for path in restricted: assert request(path,token=expired)[0]==401
    with patch.object(seed.psycopg,'connect',return_value=nullcontext(conn)):
        first=seed.executar(True); second=seed.executar(True)
    assert first['novos']==564 and second['novos']==0,(first,second)
    assert conn.execute('SELECT count(*) AS n FROM usuario WHERE id_usuario<0').fetchone()['n']==3
    assert conn.execute('SELECT count(*) AS n FROM resposta_questionario WHERE id<0 AND id_usuario IS NOT NULL').fetchone()['n']==564
    assert conn.execute('SELECT id_usuario FROM resposta_questionario WHERE id=1').fetchone()['id_usuario'] is None
    assert all(r['senha_hash'].startswith('$argon2') for r in conn.execute('SELECT senha_hash FROM usuario').fetchall())
    # Rejeita registros reservados alterados, sem atribuir autoria desconhecida.
    with conn.transaction(force_rollback=True):
        conn.execute("UPDATE resposta_questionario SET comentario='Origem desconhecida', id_usuario=NULL WHERE id=%s",(seed.ID_MAX,))
        try:
            with patch.object(seed.psycopg,'connect',return_value=nullcontext(conn)): seed.executar(True)
        except ValueError: pass
        else: raise AssertionError('Seed aceitou registro desconhecido')
    conn.execute(init_db.read_schema(True),prepare=False)
    assert conn.execute('SELECT count(*) AS n FROM resposta_questionario').fetchone()['n']==566
    print('OK: endpoints publicos/restritos, JWT expirado, autor do token, rejeicao de id no corpo, nome parcial, legado, migracao repetivel, seed idempotente e colisao protegida.')
finally:
    if 'server' in globals(): server.should_exit=True; thread.join(timeout=5)
    conn.rollback(); conn.close()
    print('ROLLBACK: nenhum dado existente alterado.')
