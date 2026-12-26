---
title: "Clafer, ClaferIG, ClaferWiki, ChocoSolver, and ClaferChocoIG 0.3.8 Released"
date: 2015-01-27
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
version: "0.3.8"
summary: "The Clafer compiler, Alloy-based instance generator, and wiki 0.3.8 are released on Hackage (clafer, claferIG, claferwiki)."
year: "2015"
month: "01"
postSlug: "clafer-claferig-and-claferwiki-038"
legacyPath: "/2015/01/clafer-claferig-and-claferwiki-038.html"
---
The Clafer compiler, Alloy-based instance generator, and wiki 0.3.8 are released on Hackage (<a href="http://hackage.haskell.org/package/clafer-0.3.8" target="_blank">clafer</a>, <a href="http://hackage.haskell.org/package/claferIG-0.3.8" target="_blank">claferIG</a>, <a href="http://hackage.haskell.org/package/claferwiki-0.3.8" target="_blank">claferwiki</a>). The Choco-based instance generator and multi-objective optimizer 0.3.8 is also released. Binary builds are available from <a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions">Clafer Tools - Binary Distributions</a>.<br />
<br />
Major changes include:<br />
<ul>
<li>Allowed having both super and reference parts of a clafer declaration. See <a href="https://github.com/gsdlab/clafer/pull/59">pull request.</a></li>
<li>Changed the intersection operator from <code>&amp;</code> to <code>**</code> to be consistent with <code>++</code> and <code>--.</code></li>
<li>Prepared for module system and behavioral Clafer extension.</li>
<li>Fixed bugs in HTML and Graph generators.</li>
<li>Replaced soft constraint <code>(...)</code> with assertion <code>assert [...]</code>. Soft constraints were never supported in any backend.</li>
<li>Phased out Alloy4.1. Alloy 4.2 is now used by default as a compiler mode, for output validation, and instance generation in ClaferIG.</li>
<li>The <code>claferwiki.sh</code> script can now run the wiki from sandbox when given the parameter <code>--sandbox</code>. </li>
</ul>
For detailed changes see pull requests: <a href="https://github.com/gsdlab/clafer/pull/60" target="_blank">Clafer</a>, <a href="https://github.com/gsdlab/claferIG/pull/23" target="_blank">ClaferIG</a>, <a href="https://github.com/gsdlab/claferwiki/pull/8" target="_blank">ClaferWiki </a>
