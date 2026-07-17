import sqlite3
import hashlib
import os
import logging

logger = logging.getLogger("AgentActivityLogger")

# Database path — sits alongside main.py in the backend folder
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "users.db")


def _get_connection():
    """Get a SQLite connection with row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create the users table if it doesn't exist."""
    conn = _get_connection()
    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
        logger.info("[Auth] Database initialized successfully.")
    except Exception as e:
        logger.error(f"[Auth] Failed to initialize database: {e}")
    finally:
        conn.close()


def _hash_password(password: str, salt: str = None) -> tuple[str, str]:
    """Hash a password with a random salt using SHA-256. Returns (hash, salt)."""
    if salt is None:
        salt = os.urandom(32).hex()
    password_hash = hashlib.sha256((salt + password).encode('utf-8')).hexdigest()
    return password_hash, salt


def signup_user(username: str, email: str, password: str) -> dict:
    """
    Register a new user.
    Returns {"success": True} or {"success": False, "message": "..."}.
    """
    username = username.strip().lower()
    email = email.strip().lower()

    if not username or not email or not password:
        return {"success": False, "message": "All fields are required."}

    if len(password) < 4:
        return {"success": False, "message": "Password must be at least 4 characters."}

    conn = _get_connection()
    try:
        # Check if username already exists
        existing = conn.execute(
            "SELECT id FROM users WHERE username = ? OR email = ?",
            (username, email)
        ).fetchone()

        if existing:
            return {"success": False, "message": "Username or email already exists."}

        password_hash, salt = _hash_password(password)
        conn.execute(
            "INSERT INTO users (username, email, password_hash, salt) VALUES (?, ?, ?, ?)",
            (username, email, password_hash, salt)
        )
        conn.commit()
        logger.info(f"[Auth] New user registered: {username}")
        return {"success": True}

    except sqlite3.IntegrityError:
        return {"success": False, "message": "Username or email already exists."}
    except Exception as e:
        logger.error(f"[Auth] Signup error: {e}")
        return {"success": False, "message": "An unexpected error occurred."}
    finally:
        conn.close()


def login_user(identifier: str, password: str) -> dict:
    """
    Authenticate a user by username OR email.
    Returns {"success": True, "username": "..."} or {"success": False, "message": "..."}.
    """
    identifier = identifier.strip().lower()

    if not identifier or not password:
        return {"success": False, "message": "Username/email and password are required."}

    conn = _get_connection()
    try:
        # Allow login with either username or email
        user = conn.execute(
            "SELECT username, password_hash, salt FROM users WHERE username = ? OR email = ?",
            (identifier, identifier)
        ).fetchone()

        if not user:
            return {"success": False, "message": "Invalid credentials."}

        password_hash, _ = _hash_password(password, user["salt"])

        if password_hash == user["password_hash"]:
            logger.info(f"[Auth] User logged in: {user['username']}")
            return {"success": True, "username": user["username"]}
        else:
            return {"success": False, "message": "Invalid credentials."}

    except Exception as e:
        logger.error(f"[Auth] Login error: {e}")
        return {"success": False, "message": "An unexpected error occurred."}
    finally:
        conn.close()


# Initialize the database when this module is imported
init_db()
