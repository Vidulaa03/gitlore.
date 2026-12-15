import { mkdirSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const backendDirectory = fileURLToPath(new URL("../", import.meta.url));
const configuredPath = process.env.DATABASE_PATH || "data/gitlore.sqlite";
const databasePath =
  configuredPath === ":memory:"
    ? configuredPath
    : isAbsolute(configuredPath)
      ? configuredPath
      : resolve(backendDirectory, configuredPath);

if (databasePath !== ":memory:") {
  mkdirSync(dirname(databasePath), { recursive: true });
}

const db = new Database(databasePath);
db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");
db.pragma("busy_timeout = 5000");

function prepareQuery(sql, parameters = []) {
  const orderedParameters = [];
  const text = sql.replace(/\$(\d+)/g, (_match, position) => {
    const value = parameters[Number(position) - 1];
    orderedParameters.push(typeof value === "boolean" ? Number(value) : value);
    return "?";
  });
  return { statement: db.prepare(text), parameters: orderedParameters };
}

function query(sql, parameters = []) {
  const { statement, parameters: orderedParameters } = prepareQuery(sql, parameters);
  if (statement.reader) {
    return { rows: statement.all(...orderedParameters) };
  }
  const result = statement.run(...orderedParameters);
  return { rows: [], rowCount: result.changes, lastInsertRowid: result.lastInsertRowid };
}

export const database = {
  query,
  connect: () => ({
    query,
    release: () => {},
  }),
  end: () => db.close(),
};

export async function initializeDatabase() {
  const schemaPath = fileURLToPath(new URL("./schema.sql", import.meta.url));
  const schema = readFileSync(schemaPath, "utf8");
  db.exec(schema);
}
