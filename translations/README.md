# Translate Turmaline

Turmaline speaks English and Portuguese. If you'd like it in your language, you can add it here.
You don't need to be a programmer or install anything: a GitHub account and a browser are enough.

## Add a language

1. Open [`en.json`](en.json), press **Copy raw file**, and come back to this folder.
2. Press **Add file → Create new file**. Name it with your language's code and `.json`:
   `es.json`, `fr.json`, `pt-PT.json`, `zh-Hans.json`. GitHub makes your own copy of the
   repository for you.
3. Paste, and translate the text on the **right** of each line. Leave the name on the left as it is:

   ```json
   "deleteTitle": "Eliminar nota",
   ```

4. Press **Commit changes**, then **Propose changes** and **Create pull request**.

**You don't have to finish it.** Leave the rest in English, or remove those lines, and the app shows
those texts in English. Someone else, or you, can add them later.

To improve a language that is already here, open its file, press the pencil, and propose the change
the same way.

## What to keep as it is

- **Fields in double braces**, such as `{{title}}` or `{{count}}`. The app puts a note's title or a number
  there. You can move them within the sentence.
- `\n`, which is a line break, and `\"`, which is a quotation mark.
- The names Turmaline, Zettelkasten and Markdown, and the names of keys, such as Ctrl.

## Plurals

Some texts come in more than one form, with endings such as `_one` and `_other`. Use the forms your
language has. Polish and Russian, for example, also need `_few` and `_many`:

```json
"count_one": "…",
"count_few": "…",
"count_many": "…",
"count_other": "…"
```

If your language has only one form, keep only `_other`.

## After you send it

A check reads your file and says, line by line, if something would break in the app. On your first pull
request it may wait for our approval to run. If you have Node.js 20 or newer, you can also run it
yourself in this folder: `node check.mjs es.json`.

Once your translation is accepted, it comes with the next version of Turmaline, in **Settings → About**.

## Good to know

- `en.json` and `pt-BR.json` are written by us, and changes made here would be overwritten.
  Found a mistake in one of them? [Open an issue](https://github.com/daniloneto/turmaline-releases/issues).
- Turmaline isn't ready for languages written from right to left, such as Arabic and Hebrew. Please open an
  issue before you start one.
- By sending a translation, you agree that it can be used and changed as part of Turmaline.
