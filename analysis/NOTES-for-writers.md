# Notes for the recap writers (from the tagging agents)

All 2,636 tagged items are in `E:\bac-info\app\src\data\items.json` (Format A). Filter by `chapters` to find
every past item of your chapter; each item's `sessionId` maps to catalog.json, whose docs give the subject
and barem text paths (`text`, relative to `E:\bac-info`). For 2009 use `variant2009` and the big file
`downloads/text/2009/100_variante_info_intensiv_c_2009.txt` (no barem exists for 2009).

## Exam format by era
- **2022–2026 (current, fixed):** I = 5 grilă × 4p (20p); II = 40p; III = 30p; 10p din oficiu; 3 ore.
  - II.1 pseudocod: a (urmărire) 6p, b (valori de intrare pentru un rezultat) 6p, c (program C/C++) 10p,
    d (structură echivalentă — schimbă tipul structurii repetitive) 6p. II.2 and II.3: 6p each.
  - II.2/II.3 rotate: struct definitions (nested fields / array fields — very frequent 2023–2026), tree from
    parent vector (fii, frați, rădăcină, niveluri), backtracking "soluția dinainte/după", string-function
    tracing, "complete the two for loops to build this matrix".
  - III.1 subprogram on digits/divisors (prime, perfect square, divisor sums, digit replacement, cmmmc),
    often returning through a reference parameter. III.2 alternates between a matrix program and a
    string/text program. III.3 "algoritm eficient": a = 2p description, b = 8p program; up to 10^6 numbers
    in bac.txt/bac.in read in one pass with O(1) memory, or a frequency vector for small values.
    Common III.3 themes: longest/counted sequences, distinct values in a sorted sequence, record/maximum
    tracking, frequency matching, exponent of a prime in n!; from 2024, recurrence given → write terms in
    reverse order.
  - Subiectul I mixes: logical/arithmetic expression or De Morgan, recursion tracing, struct field access or
    a string function, backtracking ordering, one graph or tree question. Directed graphs (strongly
    connected components, in/out degrees) regular from 2023.
  - The 2026 model and simulare reuse many 2022 subjects with small changes.
- **2019–2021:** same as current (5 grilă in I, pseudocode in II.1, three items in III).
- **2010–2018 (old layout):** I = 1 grilă + pseudocode I.2 (a/b/c/d; c = echivalent, d = program until 2018);
  II = 2 grilă + 3 open items (struct + "fill matrix with a formula" every year); III = 1 grilă + 3 open
  items; efficiency problem is III.4 (a description, b program). 2010–2013 III.3 subprogram usually an array
  operation; 2014+ number theory.
- **2009 (100 variants):** each subject 30p; I.1 grilă + pseudocode a/b/c/d; liste alocate dinamic, stive,
  cozi appear ~once per variant (no longer in the exam); recursion tracing in almost every variant;
  Subiectul III already asks for efficient file programs + description.

## Tagging conventions to know
- `algoritmi-numere` and `tablouri-1d` are almost always a secondary chapter (the item is "a subprogram"
  or "pseudocode" first). Still: those are core skills — III.1 is almost always a number-theory subprogram.
- Some figures (drawn graphs) are missing from the text; open the PDF with the Read tool when needed.
