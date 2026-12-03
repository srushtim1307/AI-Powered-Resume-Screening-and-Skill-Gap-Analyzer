import base64
from datetime import datetime
import hashlib
import hmac
import json
import time


class InvalidTokenError(Exception):
    pass


class ExpiredSignatureError(InvalidTokenError):
    pass


def _b64_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode().rstrip("=")


def _b64_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def _json_default(obj):
    if isinstance(obj, datetime):
        return int(obj.timestamp())
    if hasattr(obj, "timestamp") and callable(obj.timestamp):
        return int(obj.timestamp())
    return str(obj)


def encode(payload: dict, key: str, algorithm: str = "HS256") -> str:
    header = {"alg": algorithm, "typ": "JWT"}
    header_b64 = _b64_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    payload_b64 = _b64_encode(
        json.dumps(payload, default=_json_default, separators=(",", ":")).encode("utf-8")
    )
    signing_input = f"{header_b64}.{payload_b64}".encode("utf-8")
    sig = hmac.new(key.encode("utf-8"), signing_input, hashlib.sha256).digest()
    sig_b64 = _b64_encode(sig)
    return f"{header_b64}.{payload_b64}.{sig_b64}"


def decode(token: str, key: str, algorithms=None) -> dict:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            raise InvalidTokenError("Invalid token format")

        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("utf-8")
        expected_sig = hmac.new(key.encode("utf-8"), signing_input, hashlib.sha256).digest()
        actual_sig = _b64_decode(sig_b64)

        if not hmac.compare_digest(expected_sig, actual_sig):
            raise InvalidTokenError("Signature verification failed")

        payload_bytes = _b64_decode(payload_b64)
        payload = json.loads(payload_bytes.decode("utf-8"))

        # Verify expiration
        exp = payload.get("exp")
        if exp is not None:
            now_ts = time.time()
            if now_ts > float(exp):
                raise ExpiredSignatureError("Signature has expired")

        return payload
    except InvalidTokenError:
        raise
    except Exception as e:
        raise InvalidTokenError("Invalid token") from e
