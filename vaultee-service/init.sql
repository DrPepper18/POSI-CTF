CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL,
    password TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS username_index ON users (username);

CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY,
    session_uuid TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS session_uuid_index ON sessions (session_uuid);

CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    plaintext TEXT NOT NULL,
    ciphertext TEXT NOT NULL,
    token TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_documents (
    user_id INTEGER NOT NULL,
    document_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, document_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (document_id) REFERENCES documents(id)
);

CREATE TABLE IF NOT EXISTS lcg (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    multiplier TEXT NOT NULL,
    increment TEXT NOT NULL,
    modulus TEXT NOT NULL,
    seed TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS user_id_index ON user_documents (user_id);
CREATE INDEX IF NOT EXISTS document_id_index ON user_documents (document_id);
