# Client maps

One JSON file per client. `clients/*.json` ship with the kit (the Eurokafa example);
`clients/local/*.json` are your own clients, written by `/add-client` and **gitignored**.

| Field                | Required | What it is                                                                 |
| -------------------- | -------- | -------------------------------------------------------------------------- |
| `slug`               | yes      | lowercase id, used in commands and file names                              |
| `name`               | yes      | how you write the client's name in `/vet <Name>: …`                    |
| `aliases`            | no       | other spellings that should match                                          |
| `language`           | yes      | language for questions and the register, e.g. `sr-Latn`, `en`              |
| `about`              | no       | one or two sentences on the client's business                              |
| `repos[]`            | yes      | `name` (folder under `workspace/`), `url` (git), optional `local_source` (a folder to copy instead of cloning), optional `setup` (commands run inside the repo after fetching) |
| `functional_sources` | yes      | paths the functional agent may read: docs, how-tos, config, screenshots. May be empty |
| `technical_sources`  | yes      | paths the technical agent reads: code, schema                              |
| `data`               | no       | `kind`, `schema` (path), `query`: a command that runs ONE read-only SELECT, with `<SQL>` as the placeholder. Local or test data only |
| `contacts[]`         | yes      | `name`, `side` (`client` or `internal`), `role`, optional `reach_via`               |
| `communication`      | yes      | how to word questions for this client                                      |
| `rules[]`            | no       | rules that always apply (UAT, approvals…)                                  |
| `specifics[]`        | no       | anything else the agents should know                                       |

Never put passwords, tokens or connection strings with credentials in a map.
