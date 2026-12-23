#!/usr/bin/env node
// Checks the translations in this folder against en.json. Needs only Node 20+:
//
//   node check.mjs            every language
//   node check.mjs es.json    one language
//
// A missing text is not a problem: the app shows the English one.

import { readdirSync, readFileSync, realpathSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLURAL = /_(zero|one|two|few|many|other)$/;
const isGroup = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const fieldsOf = (text) => new Set([...text.matchAll(/\{\{\s*([^}]*?)\s*\}\}/g)].map((m) => m[1]));
const linksOf = (text) => text.match(/(?:[a-z][a-z\d+.-]*:\/\/|www\.)[^\s"')]+/gi)?.map((l) => l.replace(/[.,;:]+$/, "")) ?? [];

/** True for a code such as "es", "pt-PT" or "zh-Hans", written the standard way. */
export function isLanguageCode(code) {
  try {
    const known = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" }).of(code);
    return known !== undefined && Intl.getCanonicalLocales(code)[0] === code;
  } catch {
    return false;
  }
}

/** The plural forms a language uses for everyday counts. */
function pluralForms(code) {
  const rules = new Intl.PluralRules(code);
  return [...new Set(Array.from({ length: 101 }, (_, n) => rules.select(n)))].sort();
}

/** What is wrong with one text, or "" when it can be used. */
function problemWith(english, text, isPlural) {
  if (typeof text !== "string") return "should be a text";
  if (!text.trim()) return "is empty: remove the line and the app shows the English text";
  const want = fieldsOf(english);
  const have = fieldsOf(text);
  // "one note" reads better than "1 note", so a plural form may leave the number out.
  const missing = [...want].filter((f) => !have.has(f) && !(isPlural && f === "count"));
  const extra = [...have].filter((f) => !want.has(f));
  if (missing.length) return `is missing ${missing.map((f) => `{{${f}}}`).join(", ")}`;
  if (extra.length) return `has ${extra.map((f) => `{{${f}}}`).join(", ")}, which the English text doesn't`;
  const links = linksOf(text).filter((l) => !linksOf(english).includes(l));
  return links.length ? `has a link the English text doesn't: ${links.join(", ")}` : "";
}

/**
 * Compare a translation with the English texts.
 * `clean` is the translation without the texts that have a problem;
 * `missing` lists the texts, in the language's own plural forms, still to do.
 */
export function checkTranslation(en, other, code) {
  const problems = [];
  const missing = [];
  const forms = pluralForms(code);

  const walk = (ref, node, path) => {
    const clean = {};
    for (const [k, v] of Object.entries(node)) {
      const key = path + k;
      const general = k.replace(PLURAL, "_other");
      const isPlural = PLURAL.test(k) && Object.hasOwn(ref, general);
      const english = Object.hasOwn(ref, k) ? ref[k] : isPlural ? ref[general] : undefined;
      const problem =
        english === undefined ? "is not in en.json"
        : isGroup(english) ? (isGroup(v) ? "" : "should be a group of texts")
        : problemWith(isPlural ? ref[general] : english, v, isPlural);
      if (problem) problems.push({ key, message: problem });
      else clean[k] = isGroup(english) ? walk(english, v, `${key}.`) : v;
    }
    return clean;
  };

  const count = (ref, node, path) => {
    for (const [k, v] of Object.entries(ref)) {
      if (isGroup(v)) count(v, node[k] ?? {}, `${path}${k}.`);
      else if (!PLURAL.test(k)) {
        if (!Object.hasOwn(node, k)) missing.push(path + k);
      } else if (k.endsWith("_other")) {
        const base = k.slice(0, -"_other".length);
        for (const f of forms) if (!Object.hasOwn(node, `${base}_${f}`)) missing.push(`${path}${base}_${f}`);
      }
    }
  };

  if (!isGroup(other)) return { clean: {}, problems: [{ key: "(file)", message: "should be a JSON object" }], missing };
  const clean = walk(en, other, "");
  count(en, clean, "");
  return { clean, problems, missing };
}

function main(names) {
  const here = dirname(fileURLToPath(import.meta.url));
  const read = (file) => JSON.parse(readFileSync(join(here, file), "utf8"));
  const en = read("en.json");
  const files = names.length ? names.map((n) => basename(n)) : readdirSync(here).filter((f) => f.endsWith(".json"));
  let failed = false;
  for (const file of files.filter((f) => f !== "en.json")) {
    const code = file.replace(/\.json$/, "");
    const say = (message) => {
      failed = true;
      console.log(`  ✗ ${message}`);
    };
    console.log(file);
    if (!isLanguageCode(code)) {
      say(`"${code}" is not a language code. Use one like es, fr, pt-PT or zh-Hans.`);
      continue;
    }
    let texts;
    try {
      texts = read(file);
    } catch (e) {
      say(`Not valid JSON: ${e.message}`);
      continue;
    }
    const { problems, missing } = checkTranslation(en, texts, code);
    for (const p of problems) say(`${p.key} ${p.message}`);
    console.log(missing.length ? `  ${missing.length} texts still in English` : "  Complete");
  }
  process.exitCode = failed ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
