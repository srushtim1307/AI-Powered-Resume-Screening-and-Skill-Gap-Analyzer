import base64
import hashlib
import hmac
import os
from typing import Tuple, Optional

from pwdlib import PasswordHash


class UnifiedPasswordHasher:
    """Secure, multi-algorithm password hasher supporting Argon2 and legacy formats.

    - New passwords are encrypted using Argon2id (pwdlib recommended).
    - Existing Argon2 hashes ($argon2id$, $argon2i$) verify directly.
    - Legacy Base64 PBKDF2-HMAC-SHA256 hashes are explicitly detected and verified.
    - Verified legacy hashes are automatically scheduled for upgrade to Argon2id.
    - Argon2 hashes are never passed to base64 decoding.
    """

    def __init__(self) -> None:
        self._argon2 = PasswordHash.recommended()

    def hash(self, password: str) -> str:
        """Hash a password with Argon2id."""
        return self._argon2.hash(password)

    def verify(self, password: str, stored_hash: str) -> bool:
        """Verify whether a plaintext password matches the stored hash."""
        verified, _ = self.verify_and_update(password, stored_hash)
        return verified

    def verify_and_update(
        self, password: str, stored_hash: str
    ) -> Tuple[bool, Optional[str]]:
        """Verify password and return (verified, new_hash_if_upgrade_needed).

        Returns:
            (True, None) if verified and hash format/parameters are already optimal.
            (True, new_hash) if verified but hash should be upgraded (e.g. legacy PBKDF2).
            (False, None) if password does not match or hash is invalid.
        """
        if not stored_hash or not password:
            return False, None

        # 1. Primary format: Argon2 ($argon2id$, $argon2i$, $argon2d$)
        if stored_hash.startswith("$argon2"):
            try:
                verified, updated_hash = self._argon2.verify_and_update(
                    password, stored_hash
                )
                return verified, updated_hash
            except Exception:
                return False, None

        # 2. Legacy format: Base64-encoded PBKDF2-HMAC-SHA256 (SimplePasswordHash)
        # Explicit format check: never attempt on Argon2 or bcrypt prefixes
        if not stored_hash.startswith("$"):
            try:
                raw_bytes = base64.b64decode(stored_hash.encode("utf-8"), validate=True)
                # SimplePasswordHash format: 16 bytes salt + 32 bytes derived key (48 bytes total)
                if len(raw_bytes) == 48:
                    salt = raw_bytes[:16]
                    dk = raw_bytes[16:]
                    new_dk = hashlib.pbkdf2_hmac(
                        "sha256", password.encode("utf-8"), salt, 100_000
                    )
                    if hmac.compare_digest(dk, new_dk):
                        # Verified successfully! Upgrade legacy hash to Argon2id
                        upgraded_hash = self.hash(password)
                        return True, upgraded_hash
            except Exception:
                pass

        return False, None


# Singleton instance and backwards-compatibility alias
password_hasher = UnifiedPasswordHasher()
SimplePasswordHash = password_hasher
PasswordHash = password_hasher
