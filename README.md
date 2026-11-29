# agent-that-says-no

Working repo for the talk demo. It holds both repos of the demo side by side until they are published
separately:

| Folder | Becomes | What it is |
|--------|---------|------------|
| [vtk-vet-demo/](vtk-vet-demo/) | `vtk-vet-demo` | the agent kit guests clone: agents, orchestrator, client maps, setup |
| [eurokafa-demo/](eurokafa-demo/) | `eurokafa-demo` | the invented client system the agents look at |

The kit never contains client code: `/vtk-setup eurokafa` copies `eurokafa-demo/` into
`vtk-vet-demo/workspace/` (or clones it from GitHub once it is published separately).

Build status and open decisions: [PLAN.md](PLAN.md).

## Try it from this repo

```bash
cd vtk-vet-demo && claude
```

```
/vtk-setup eurokafa
/vtk-vet Eurokafa: „Treba nam da možemo da stavimo kupca na čekanje.“
```

Requires Claude Code, git and Node 22+.
