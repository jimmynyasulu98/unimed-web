"""Create a private website configuration directory for a new Compose project."""
import argparse
import os
from pathlib import Path
import secrets

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("directory", type=Path)
args = parser.parse_args()
os.umask(0o077)
if args.directory.exists():
    parser.exit(1, "Directory exists. Reuse its configuration or select a new directory.\n")
args.directory.mkdir(parents=True, mode=0o700)
app_password = secrets.token_hex(32)
for filename, value in [
    ("db-admin-password", secrets.token_hex(32)),
    ("db-app-password", app_password),
]:
    path = args.directory / filename
    with path.open("x") as stream:
        stream.write(value + "\n")
    # Compose mounts individual files. Postgres runs under its own uid.
    # The private parent directory restricts access to the deployment account on the host.
    path.chmod(0o444)
with (args.directory / "app.env").open("x") as stream:
    stream.write(
        f"DATABASE_URL=postgresql://website_app:{app_password}@website-db:5432/unimed_website\n"
        "NEXT_PUBLIC_SITE_URL=https://unimed.unima.ac.mw\n"
        "NEXT_PUBLIC_UNIMED_MIS_URL=https://unimedmis.unima.ac.mw\n"
        "LOCAL_STORAGE_ROOT=/app/uploads\n"
        "LOCAL_STORAGE_PUBLIC_BASE_URL=/uploads\n"
        "SECURE_COOKIES=false\n"
    )
print("Created private staging configuration. SECURE_COOKIES=false is for the loopback HTTP preview.")
