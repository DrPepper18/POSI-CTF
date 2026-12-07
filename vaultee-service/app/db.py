import aiosqlite

global DB_CONN


async def insert_user(username, password):
    query = 'INSERT INTO users (username, password) VALUES (?, ?);'
    async with DB_CONN.execute(query, (username, password)) as cursor:
        user_id = cursor.lastrowid
    return user_id


async def insert_session(session_uuid, user_id):
    query = 'INSERT INTO sessions (session_uuid, user_id) VALUES (?, ?);'
    async with DB_CONN.execute(query, (session_uuid, user_id)) as cursor:
        session_id = cursor.lastrowid
    return session_id


async def get_session_by_uuid(session_uuid):
    query = 'SELECT * FROM sessions WHERE session_uuid = ?'
    async with DB_CONN.execute(query, (session_uuid,)) as cursor:
        session = await cursor.fetchone()
    return session


async def insert_document(name, plaintext, ciphertext, token):
    query = 'INSERT INTO documents (name, plaintext, ciphertext, token) VALUES (?, ?, ?, ?)'
    async with DB_CONN.execute(query, (name, plaintext, ciphertext, token)) as cursor:
        return cursor.lastrowid


async def link_document_to_user(user_id, document_id):
    query = 'INSERT INTO user_documents (user_id, document_id) VALUES (?, ?)'
    await DB_CONN.execute(query, (user_id, document_id))
    await DB_CONN.commit()


async def get_user_documents(user_id):
    query = '''
        SELECT documents.* 
        FROM documents 
        JOIN user_documents ON documents.id = user_documents.document_id 
        WHERE user_documents.user_id = ?
    '''
    async with DB_CONN.execute(query, (user_id,)) as cursor:
        return await cursor.fetchall()


async def get_user_by_username(username):
    query = 'SELECT * FROM users WHERE username = ?'
    async with DB_CONN.execute(query, (username,)) as cursor:
        user = await cursor.fetchone()
    return user


async def get_session_by_user_id(user_id):
    query = 'SELECT * FROM sessions WHERE user_id = ?'
    async with DB_CONN.execute(query, (user_id,)) as cursor:
        session = await cursor.fetchone()
    return session


async def get_user_id_by_session_uuid(session_uuid):
    query = 'SELECT user_id FROM sessions WHERE session_uuid = ?'
    async with DB_CONN.execute(query, (session_uuid,)) as cursor:
        user_id = await cursor.fetchone()
    return user_id


async def get_document_by_token(token):
    query = 'SELECT * FROM documents WHERE token = ?'
    async with DB_CONN.execute(query, (token,)) as cursor:
        document = await cursor.fetchone()
    return document

async def get_document_by_name(document_name):
    query = 'SELECT * FROM documents WHERE name = ?'
    async with DB_CONN.execute(query, (document_name,)) as cursor:
        document = await cursor.fetchone()
    return document

async def get_last_1000_usernames():
    query = 'SELECT username FROM users ORDER BY id DESC LIMIT 1000;'
    async with DB_CONN.execute(query) as cursor:
        users = await cursor.fetchall()
    return [user[0] for user in users]

async def get_lcg():
    query = 'SELECT * FROM lcg ORDER BY id DESC LIMIT 1;'
    async with DB_CONN.execute(query) as cursor:
        result = await cursor.fetchone()
    return result


async def save_lcg(multiplier, increment, modulus, seed):
    query = 'INSERT INTO lcg (multiplier, increment, modulus, seed) VALUES (?, ?, ?, ?)'
    async with DB_CONN.execute(query, (multiplier, increment, modulus, seed)) as cursor:
        lcg_id = cursor.lastrowid
    return lcg_id

def is_bad_size(tx, data, size):
    if len(data) >= size:
        tx.write("Будь более краток\n".encode('utf-8'))
        return True
    return False


async def commit_transaction():
    await DB_CONN.commit()


async def connect_db():
    global DB_CONN
    DB_CONN = await aiosqlite.connect('data/sqlite.db')