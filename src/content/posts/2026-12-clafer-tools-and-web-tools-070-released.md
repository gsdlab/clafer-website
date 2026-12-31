---
title: "Clafer tools and web tools 0.7.0 released: bitvectors, indexed sequences, and proofs for traces of any length"
date: 2026-12-31
author: "Michał Antkiewicz"
authorUrl: "https://uwaterloo.ca/waterloo-intelligent-systems-engineering-lab/profiles/michal-antkiewicz"
version: "0.7.0"
shortTitle: "Bitvectors, sequences and unbounded proofs"
summary: "This release makes Clafer more expressive, with bitvectors, indexed sequences, parameterized clafers, sums with a condition, and transitive closure. With Z3, clafersg can now prove temporal assertions for traces of any length."
year: "2026"
month: "12"
postSlug: "clafer-tools-and-web-tools-070-released"
legacyPath: "/2026/12/clafer-tools-and-web-tools-070-released.html"
---

This release makes Clafer more expressive. Models can use bitvectors, indexed sequences, loops, parameterized clafers, sums with a condition, and transitive closure. With Z3, `clafersg` can now prove temporal assertions for traces of any length, not only up to a bound. Instances have the same stable names in every backend, and many wrong or missing results in the three backends are fixed. Binaries are available from the [Clafer tools binary distributions](https://wiselab.uwaterloo.ca/clafer-tools-binary-distributions/) page, and the Haskell packages are on Hackage: [clafer](https://hackage.haskell.org/package/clafer-0.7.0), [claferIG](https://hackage.haskell.org/package/claferIG-0.7.0), [claferwiki](https://hackage.haskell.org/package/claferwiki-0.7.0).

The new language constructs are in the Java tools: `claferc`, `clafersg` and the language server. The Haskell compiler and claferIG are still released, but they do not support these constructs.

## Bitvectors

`bv<N>` is an integer of `N` bits, with arithmetic that wraps around, as in hardware and in most programming languages. The short names `bv8`, `bv32` and `bv64` work too. There are bitwise operators, shifts, rotations, signed and unsigned comparisons, and hexadecimal and binary literals. This model inverts a small hash function:

```clafer
hash
    input -> bv32
    mixed -> bv32 = rotl(input ^ 0x5A5A5A5A, 7)
    output -> bv32 = mixed * 0x01000193
[ hash.output = 0xDEADBEEF ]
```

`clafersg` finds the only solution, `input -> 0x31c74677`. Bitvectors need Z3, and `clafersg` chooses it automatically ([#196](https://github.com/gsdlab/chocosolver/issues/196)).

## Sequences, loops and parameters

A clafer can be an indexed sequence, such as `cell[9][9]`. An abstract clafer can have parameters, such as a size. Loops over indices state a constraint for each row or column, and `*` selects all of them:

```clafer
abstract Latin<N>
    cell[N][N] -> integer
    for r in 0..N-1
        for c in 0..N-1
            [ cell[r][c] >= 1 && cell[r][c] <= N ]
        [ #(cell[r][*].dref) = N ]
        [ #(cell[*][r].dref) = N ]

square : Latin<4>
```

The compiler expands all this into ordinary clafers, so it works with all three backends ([#197](https://github.com/gsdlab/chocosolver/issues/197)). See the guide to [indexed sequences](https://github.com/gsdlab/chocosolver/blob/master/frontend/INDEXED_SEQUENCES.md).

## Sums with a condition

`sum`, `product` and `count` can select what they add up. Capacity constraints, for example, are now one line:

```clafer
abstract Host
    capacity -> integer
    [ (sum v : VM where v.host = this | v.ram) <= capacity ]
    [ (count v : VM where v.host = this) <= 2 ]
abstract VM
    ram -> integer
    host -> Host
```

They work with all three backends for integers. Z3 also supports sums and products of decimals, reals and bitvectors ([#304](https://github.com/gsdlab/chocosolver/issues/304)).

## Reachability

`closure(r)` follows a relation any number of times, `rclosure(r)` also includes the start, and `inverse(r)` follows it backwards. For example, no service may depend on itself, even indirectly:

```clafer
abstract Service
    needs -> Service *
    [ this not in this.closure(needs) ]
```

All three backends support them ([#312](https://github.com/gsdlab/chocosolver/issues/312)).

## Proofs for traces of any length

Until now, checking a temporal model meant looking for a counterexample up to some trace length. Z3 can now prove an assertion for all infinite traces:

```clafer
final counter
    value -> integer := 0
        [ let v = this.dref in X (this.dref = (if v < 5 then v + 1 else 0)) ]
    assert [ value >= 0 && value <= 5 ]
    assert [ value = 0 --> value = 1 ]
```

`clafersg --backend z3 -v --z3-k-induction --file counter.cfr` reports that both assertions are "proved for all infinite traces within the scopes". The number of instances is still bounded by the scopes, but the length of the traces is not. The result can also be a counterexample, or inconclusive, which happens mostly with unbounded values. A model that has no traces at all is reported as such, since any assertion holds for it ([#179](https://github.com/gsdlab/chocosolver/pull/179)). See the [Z3 guide](https://github.com/gsdlab/chocosolver/blob/master/z3/README.md).

For scripts and continuous integration, `-v --exit-code` returns 0 when all assertions hold, 2 when one fails, and 3 when the result is inconclusive ([#211](https://github.com/gsdlab/chocosolver/issues/211)).

## Tested on a whole book

Kacper Bąk modeled problems from all 28 chapters of Dennis Yurichev's [SAT/SMT by Example](https://smt.st/) in Clafer: 693 encodings of puzzles, scheduling, verification, cryptography and more. Of these, 565 pass with Z3, 514 with Choco and 248 with Alloy. The others need a feature that the backend lacks, or more time or memory. This work led to many of the new constructs and fixes in this release. The [models](https://github.com/gsdlab/ClaferCaseStudies/tree/master/PlainClafer/SatSmtByExample) are a good place to learn how to use the constructs.

## Before you upgrade

- **Constraints on the same line need a space before `[`.** Write `a -> integer [ this > 3 ]`. Without the space, `[` now starts an index ([#197](https://github.com/gsdlab/chocosolver/issues/197)).
- **Instances have new names in some outputs.** They follow the path from the top of the model and are the same in Choco, Alloy and Z3. The JSON output has a new format, with the identifier of each instance's clafer in `declarationUid`, and Choco's decimals are now numbers. Programs that read this output may need a change ([#152](https://github.com/gsdlab/chocosolver/issues/152)).
- **More names are reserved.** For example, a clafer can no longer be called `ref`. The error message says so and gives the position ([#302](https://github.com/gsdlab/chocosolver/issues/302), [#344](https://github.com/gsdlab/chocosolver/issues/344)).
- **Some models may give different results,** because of corrected errors, including instances that were missing or should not exist. Missing integers now follow one rule in every backend: arithmetic treats them as 0, while `sum` and `product` leave them out ([clafer #65](https://github.com/gsdlab/clafer/issues/65)).

## Also in this release

- **clafersg**, the Clafer solution generator, and **claferc**, the compiler in Java, [release pull request (0.7.0)](https://github.com/gsdlab/chocosolver/pull/388). It lists the issues that this release closes, and the [change log](https://github.com/gsdlab/chocosolver/blob/master/CHANGES.md) has all the changes.
  - faster solving of many kinds of models, including job-shop scheduling with Choco
  - Alloy and Z3 warn when an assertion holds only because the model has no traces
  - `if … then … else …` no longer needs parentheses on the right of a comparison
- **clafer** compiler, [release pull request (0.7.0)](https://github.com/gsdlab/clafer/pull/153).
  - builds with GHC 9.12.5
  - accepts negative numbers and integer arithmetic as reference targets, and gives better error messages
  - `x.k.parent` is now empty when there is no `k`
- **claferIG**, the Alloy-based instance generator, [release pull request (0.7.0)](https://github.com/gsdlab/claferIG/pull/58).
  - uses clafer-0.7.0; builds with GHC 9.12.5
- **claferwiki**, [release pull request (0.7.0)](https://github.com/gsdlab/claferwiki/pull/38).
  - uses clafer-0.7.0; builds with GHC 9.12.5
- **[Clafer for Visual Studio Code](https://github.com/gsdlab/clafer-vscode)**, [release pull request (0.7.0)](https://github.com/gsdlab/clafer-vscode/pull/21).
  - highlights `inverse`, `closure` and `rclosure`
  - install the `.vsix` file from the [GitHub release](https://github.com/gsdlab/clafer-vscode/releases/tag/0.7.0) with `code --install-extension clafer-syntax-0.7.0.vsix`
- **[Clafer Tools for Sublime Text](https://github.com/gsdlab/ClaferToolsST)**, [release pull request (0.7.0)](https://github.com/gsdlab/ClaferToolsST/pull/16).
  - for Clafer 0.7.0
- **[Clafer skills for Claude Code](https://github.com/gsdlab/clafer-skills)**, [release pull request (0.7.0)](https://github.com/gsdlab/clafer-skills/pull/6).
  - how to prove temporal assertions with Z3, and what each result means
- **Web tools**, release pull requests (0.7.0): [ClaferIDE](https://github.com/gsdlab/ClaferIDE/pull/40), [ClaferConfigurator](https://github.com/gsdlab/ClaferConfigurator/pull/31) and [ClaferMooVisualizer](https://github.com/gsdlab/ClaferMooVisualizer/pull/47).
  - run `claferc` and `clafersg` 0.7.0, so models can use the new language constructs, e.g., bitvectors and indexed sequences
  - ClaferConfigurator and ClaferMooVisualizer treat `real`, `double` and bitvector attributes as numbers in ranges, filters and sorting, and the table shows their exact values, e.g., `1/3`
  - ClaferConfigurator and ClaferMooVisualizer read the JSON output of `clafersg`, so the new instance names do not affect features and objectives. They still read instances saved with earlier versions; save new ones for upload with `--json`
  - ClaferMooVisualizer shows the cause when an instance file cannot be read

## Download

The release has two bundles, which unpack into the same folder and together are the whole toolset:

- **Java bundle:** clafersg, claferc and the language server, with Z3, Alloy and the optimized MiniSat solvers. It is the same for every operating system and CPU: [.tar.gz](https://wiselab.uwaterloo.ca/clafer-tools-binary-distributions/clafer-tools-java-0.7.0.tar.gz) for Linux and macOS, and [.zip](https://wiselab.uwaterloo.ca/clafer-tools-binary-distributions/clafer-tools-java-0.7.0.zip) for Windows. It needs Java 21 or newer, and Z3 on Linux needs glibc 2.38 or newer. There is no Z3 library for Windows on arm64; Choco and Alloy work there.
- **Haskell bundle:** clafer and claferIG [for Linux x86_64](https://wiselab.uwaterloo.ca/clafer-tools-binary-distributions/clafer-tools-haskell-0.7.0-linux-x86_64.tar.gz), with glibc 2.39 or newer. claferIG needs Java 21 or newer.

You can also try the tools online: [ClaferIDE](https://wiselab.uwaterloo.ca/claferide), [ClaferConfigurator](https://wiselab.uwaterloo.ca/claferconfigurator), [ClaferMooVisualizer](https://wiselab.uwaterloo.ca/clafervisualizer), the [Clafer Model Wiki](https://wiselab.uwaterloo.ca/modelwiki/), the [Railway Wiki](https://wiselab.uwaterloo.ca/railwaywiki/) and the [Traffic Lights Wiki](https://wiselab.uwaterloo.ca/trafficlightswiki/).

## A preview of the new website

We are preparing a new website for Clafer, and a [preview](https://gsdlab.github.io/clafer-website/) is already live. It has a guide to [your first model](https://gsdlab.github.io/clafer-website/first-model/), the [manuals](https://gsdlab.github.io/clafer-website/documentation/) of each release, and all the posts of this blog. It will replace the current site at clafer.org. Until then, please tell us what is missing or unclear by opening an [issue](https://github.com/gsdlab/clafer-website/issues).

Thanks to Kacper Bąk, who designed and implemented most of this release, and to Frank Zeyda, whose fixes in the Sigil-Logic fork of Clafer were adapted for it.
