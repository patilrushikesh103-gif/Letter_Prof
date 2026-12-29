# Branching clinical cases

Virtual-patient cases for medical teaching. The learner reads a bedside monitor, commits to a decision and follows its consequences to an ending. The debrief shows their route on a decision map, with feedback and references.

## Use it

Open `index.html` in a browser. There is no build step, server or account.

| Case | Decision steps | Main source |
|---|---|---|
| Collapse during a ceftriaxone infusion (anaphylaxis) | 8 | WAO guidance 2020 |
| Found collapsed in the spray shed (organophosphorus poisoning) | 8 | Eddleston et al., Lancet 2008 |
| Three days without insulin (DKA) | 9 | ADA/EASD consensus report 2024 |

- **Learning mode** shows feedback after each decision. **Assessment mode** holds it until the debrief.
- **Copy report** gives students a text record to submit. Results are not sent anywhere.
- **Write a case** edits a copy of any case or a blank one. It flags dead ends, broken links and citations missing from the reference list.
- Drafts, saved cases and progress stay in one browser. Export JSON to back up or share.

## Add a built-in case

Put a file in `cases/` that pushes an object to `window.CASES`, then add its `<script>` tag to `index.html`. Copy an existing case for the format. Option ratings are `best`, `ok`, `poor` and `danger`; ending outcomes are `good`, `mixed` and `bad`.

## Test

`node --test` checks the engine and every built-in case: links, endings, citations, and that the correct option is not usually the longest.

## Limits

Formative use only. The score is not validated for assessment. Have a subject expert review each case against local protocols before teaching with it.
