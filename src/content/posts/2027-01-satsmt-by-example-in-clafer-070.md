---
title: "SAT/SMT by Example in Clafer 0.7.0"
date: 2027-01-02
author: "Kacper Bąk"
authorUrl: "https://kacper.me/"
summary: "We modeled all 28 chapters of Dennis Yurichev's SAT/SMT by Example across Choco, Z3, and Alloy (693 encodings, 639 verified), driving the main language and performance improvements in Clafer 0.7.0."
year: "2027"
month: "01"
postSlug: "satsmt-by-example-in-clafer-070"
legacyPath: "/2027/01/satsmt-by-example-in-clafer-070.html"
---

We just released **Clafer 0.7.0** and a lot of what went into this release came from one exercise: we modeled all 28 chapters of Dennis Yurichev's *[SAT/SMT by Example](https://smt.st/)* and ran them across our three backends, Choco (CP), Z3 (SMT), and Alloy (SAT).

Clafer was built for structural and feature modeling, so we expected it to stall on bit-twiddling, program verification, or cryptanalysis. Surprisingly, every eligible problem in the book could be expressed: 693 encodings in total, with 639 verified against independent checkers and 54 hard instances still timing out.

Our first pass was verbose in places (459k lines of mostly generated `.cfr` files) and exposed three soundness bugs in our own backends, along with 14 bugs in the book's scripts. That friction drove the main additions in 0.7.0: native bitvectors (`bv<N>`), compile-time indexed sequences and templates, filtered `sum`/`count`, and transitive closure. Rewriting the suite cut it by two-thirds, to 148k lines. For example, the 64-bit hash preimage model dropped from 5,810 lines to 9, and finds all 16 preimages in 0.6s:

```clafer
hash
  inp -> bv64
  i1 -> bv64 = inp * 0x5D7E0D1F2E0F1F84
  i2 -> bv64 = rotr(i1, i1 & 0xF)
  i3 -> bv64 = i2 ^ 0x388D76AEE8CB1500
  i4 -> bv64 = rotl(i3, i3 & 0xF)
  i5 -> bv64 = i4 + 0xD2E9EE7E83C4285B
  outp -> bv64 = rotl(i5, i5 % 60)
```

Backend performance moved almost as much. Idiomatic models that used to time out past 30s now finish in a couple of seconds (VM packing in 0.7s, 10×10 job-shop in 2–4s, 64-bit de Bruijn down from 40s to under 1s). For Wikipedia's degree-sequence graph problem, a 6-line unlabeled model lets Choco enumerate all 12 non-isomorphic graphs in 1.5s, compared to 3.3s on Z3.

No single backend wins across the board. Z3 covers every feature used in the study (565/693 passing), though our closure lowering still takes too long to encode. Choco (514/693) beats Z3 on combinatorial designs, graph symmetry, and string crosswords, but does not support bitvectors, reals, or temporal models. Alloy (248/693) handles small relational problems well and runs into bounded-integer limits on arithmetic. Formulation still matters too: two equivalent encodings can differ by 10×, and hard problems like order-8 MOLS or free CRC-64 remain out of reach.

The models, checkers, and full report are in [ClaferCaseStudies](https://github.com/gsdlab/ClaferCaseStudies/tree/0.7.0/PlainClafer/SatSmtByExample) ([FINDINGS.md](https://github.com/gsdlab/ClaferCaseStudies/blob/0.7.0/PlainClafer/SatSmtByExample/FINDINGS.md)).
