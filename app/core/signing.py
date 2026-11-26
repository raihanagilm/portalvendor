"""Utilitas penandatanganan kriptografis Ed25519 untuk Signed Policy JSON."""
import base64
import json
from pathlib import Path
from typing import Any, Dict, Tuple

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)

from app.core.config import settings


def canonical_policy_bytes(payload: Dict[str, Any]) -> bytes:
    """Menserialisasi payload tanpa field signature secara deterministik."""
    clean = {k: v for k, v in payload.items() if k != "signature"}
    return json.dumps(
        clean,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
    ).encode("utf-8")


def ensure_ed25519_keypair(
    private_path: str | None = None,
    public_path: str | None = None,
) -> Tuple[Ed25519PrivateKey, str]:
    """Memuat pasangan kunci Ed25519 atau membuatnya otomatis di mode development."""
    priv_file = Path(private_path or settings.ED25519_PRIVATE_KEY_PATH)
    pub_file = Path(public_path or settings.ED25519_PUBLIC_KEY_PATH)

    if priv_file.exists():
        private_key = serialization.load_pem_private_key(
            priv_file.read_bytes(),
            password=None,
        )
        if not isinstance(private_key, Ed25519PrivateKey):
            raise ValueError("Kunci privat yang ditemukan bukan bertipe Ed25519.")
        pub_pem = private_key.public_key().public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo,
        ).decode("utf-8")
        if not pub_file.exists():
            pub_file.parent.mkdir(parents=True, exist_ok=True)
            pub_file.write_text(pub_pem, encoding="utf-8")
        return private_key, pub_pem

    if str(settings.APP_ENV).lower().strip() == "production":
        raise RuntimeError(
            "Kunci privat Ed25519 wajib tersedia di produksi (ED25519_PRIVATE_KEY_PATH)."
        )

    private_key = Ed25519PrivateKey.generate()
    priv_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    )
    pub_pem_bytes = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    priv_file.parent.mkdir(parents=True, exist_ok=True)
    pub_file.parent.mkdir(parents=True, exist_ok=True)
    priv_file.write_bytes(priv_pem)
    pub_file.write_bytes(pub_pem_bytes)
    return private_key, pub_pem_bytes.decode("utf-8")


def sign_policy_payload(payload: Dict[str, Any], private_key: Ed25519PrivateKey) -> str:
    """Menandatangani payload policy kanonis dan mengembalikan signature Base64."""
    signature_bytes = private_key.sign(canonical_policy_bytes(payload))
    return base64.b64encode(signature_bytes).decode("ascii")


def verify_policy_signature(signed_payload: Dict[str, Any], public_key_pem: str) -> bool:
    """Memverifikasi keaslian payload policy memakai kunci publik Ed25519."""
    signature_b64 = signed_payload.get("signature")
    if not signature_b64 or not isinstance(signature_b64, str):
        return False
    try:
        pub_key = serialization.load_pem_public_key(public_key_pem.encode("utf-8"))
        if not isinstance(pub_key, Ed25519PublicKey):
            return False
        sig_bytes = base64.b64decode(signature_b64, validate=True)
        pub_key.verify(sig_bytes, canonical_policy_bytes(signed_payload))
        return True
    except (ValueError, InvalidSignature):
        return False
