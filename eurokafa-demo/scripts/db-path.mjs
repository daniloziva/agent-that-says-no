import { fileURLToPath } from 'node:url'

// EUROKAFA_DB lets scripts/screens.mjs work on a throwaway copy.
export const DB_PATH = process.env.EUROKAFA_DB ?? fileURLToPath(new URL('../data/eurokafa.db', import.meta.url))
