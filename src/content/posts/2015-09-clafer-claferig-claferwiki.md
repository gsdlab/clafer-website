---
title: "Clafer, ClaferIG, and ClaferWiki 0.4.1 Released"
date: 2015-09-01
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
version: "0.4.1"
summary: "Clafer compiler, Alloy-based instance generator, and wiki 0.4.1 are released on Hackage (clafer, claferIG, claferwiki)."
year: "2015"
month: "09"
postSlug: "clafer-claferig-claferwiki"
legacyPath: "/2015/09/clafer-claferig-claferwiki.html"
---
Clafer compiler, Alloy-based instance generator, and wiki 0.4.1 are released on Hackage (<a href="http://hackage.haskell.org/package/clafer-0.4.1" target="_blank">clafer</a>,&nbsp;<a href="http://hackage.haskell.org/package/claferIG-0.4.1" target="_blank">claferIG</a>,&nbsp;<a href="http://hackage.haskell.org/package/claferwiki-0.4.1" target="_blank">claferwiki</a>). The release also includes the Choco3-based instance generator and optimizer 0.4.0, which; however, does not yet support the new features of the language.<br />
<br />
Binary builds are available from&nbsp;<a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions">Clafer Tools - Binary Distributions</a>.<br />
<br />
<a href="http://www.clafer.org/2015/09/clafer-web-tools-041-released.html" target="_blank">See the corresponding release 0.4.1 of the web tools.</a><br />
<br />
<br />
Major changes include:<br />
<ul>
<li>Fixed problems with automatic dereferencing, see <a href="https://github.com/gsdlab/clafer/blob/develop/test/positive/leftAssocDeref.cfr">leftAssocDeref.cfr</a>, <a href="https://github.com/gsdlab/clafer/blob/develop/test/positive/navAndDeref.cfr">navAndDeref.cfr</a>, and <a href="https://github.com/gsdlab/clafer/blob/develop/test/regression/navAndDeref.als.reg">navAndDeref.als.reg</a>.</li>
<li>Fixed type system problems.&nbsp;</li>
<li>Added Alloy and Choco escapes, see <a href="https://github.com/gsdlab/clafer/blob/develop/test/positive/escapes.cfr">escapes.cfr</a>. Code in Alloy escapes is included at the beginning of the Alloy output, whereas, Choco escapes are included at the end of Choco output.&nbsp;</li>
<li>Changed ref to dref.&nbsp;</li>
<li>Added handling and deprecation warnings for deprecated ref and &amp;; instead dref and ** should be used, see <a href="https://github.com/gsdlab/clafer/blob/develop/test/positive/deprecated.cfr">deprecated.cfr</a>.&nbsp;</li>
<li>Fixed bugs with incorrect addition of .drefs in arithmetic, see <a href="https://github.com/gsdlab/clafer/blob/develop/arithmetic.cfr">arithmetic.cfr</a>.&nbsp;</li>
<li>Fixed missing links bugs in HTML output.&nbsp;</li>
<li>Added continuous integration with <a href="https://travis-ci.org/gsdlab/clafer">TravisCI</a>.</li>
</ul>
For details, see&nbsp;<a href="https://github.com/gsdlab/clafer/pull/71" target="_blank">Clafer Release 0.4.1 Pull Request</a>.<br />
<br />
Previous release&nbsp;<a href="http://www.clafer.org/2015/07/clafer-claferig-claferwiki-040-released.html">Clafer, ClaferIG, ClaferWiki, ChocoSolver, and ClaferChocoIG 0.4.0 Released</a>.
