# Client maps

One JSON file per client. `clients/*.json` ship with the kit (the Eurokafa example);
`clients/local/*.json` are your own clients, written by `/add-client` and **gitignored**.

You rarely write a map by hand. `/add-client` fetches the code, runs `scripts/scan-client.mjs` to fill
in the paths, asks about contacts, tone and rules, and checks the result with
`node scripts/check-client.mjs <slug>`. Run that check yourself after editing a map.

| Field                | Required | What it is                                                                 |
| -------------------- | -------- | -------------------------------------------------------------------------- |
| `slug`               | yes      | lowercase id, used in commands and file names                              |
| `name`               | yes      | how you write the client's name in `/vet <Name>: …`                    |
| `aliases`            | no       | other spellings that should match                                          |
| `language`           | yes      | language for questions and the register, e.g. `sr-Latn`, `en`              |
| `about`              | no       | one or two sentences on the client's business                              |
| `repos[]`            | yes      | `name` (folder under `workspace/`), `url` (git), optional `local_source` (a folder on this machine, `~` allowed, copied instead of cloned, without `.env` files or build output), optional `setup` (commands run inside the repo after fetching) |
| `functional_sources` | yes      | paths the functional agent may read: docs, how-tos, config, screenshots. May be empty |
| `technical_sources`  | yes      | paths the technical agent reads: code, schema                              |
| `data`               | no       | `kind`, `schema` (path), `query`: a command that runs ONE read-only SELECT, with `<SQL>` as the placeholder. Local or test data only |
| `contacts[]`         | yes      | `name`, `side` (`client` or `internal`), `role`, optional `reach_via`               |
| `communication`      | yes      | how to word questions for this client                                      |
| `rules[]`            | no       | rules that always apply (UAT, approvals…)                                  |
| `specifics[]`        | no       | anything else the agents should know                                       |

## `data.query` templates

The technical agent runs `data.query` with `<SQL>` replaced by one `SELECT`. Point it at a local or
test copy, never production, and use a database user that can only read. Credentials live in an
environment variable you set in your own shell, never in the map.

| Database | `query` |
| --- | --- |
| SQLite file | `node scripts/sql-sqlite.mjs workspace/<repo>/<file>.db "<SQL>"` (opens the file read-only, one SELECT only) |
| Postgres | `PGOPTIONS='-c default_transaction_read_only=on' psql "$VET_DB_URL" -X -c "<SQL>"` |
| MySQL / MariaDB | `mysql --login-path=vet --init-command="SET SESSION TRANSACTION READ ONLY" -e "<SQL>"` (store the login once with `mysql_config_editor set --login-path=vet …`) |
| SQL Server | `sqlcmd -S "$VET_DB_SERVER" -d "$VET_DB_NAME" -K ReadOnly -Q "<SQL>"` (password in `SQLCMDPASSWORD`) |
| In Docker | prefix any of the above with `docker exec <container>` |

No database at hand? Leave `data` out. The technical agent then works from code alone.

Never put passwords, tokens or connection strings with credentials in a map. `check-client.mjs`
fails a map that looks like it contains one.
