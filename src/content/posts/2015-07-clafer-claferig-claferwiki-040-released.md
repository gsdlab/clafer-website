---
title: "Clafer, ClaferIG, ClaferWiki, ClaferChocoIG 0.4.0 Released"
date: 2015-07-29
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
version: "0.4.0"
summary: "Clafer compiler, Alloy-based instance generator, and wiki 0.4.0 are released on Hackage (clafer, claferIG, claferwiki)."
year: "2015"
month: "07"
postSlug: "clafer-claferig-claferwiki-040-released"
legacyPath: "/2015/07/clafer-claferig-claferwiki-040-released.html"
---
Clafer compiler, Alloy-based instance generator, and wiki 0.4.0 are released on Hackage (<a href="http://hackage.haskell.org/package/clafer-0.4.0" target="_blank">clafer</a>, <a href="http://hackage.haskell.org/package/claferIG-0.4.0" target="_blank">claferIG</a>, <a href="http://hackage.haskell.org/package/claferwiki-0.4.0" target="_blank">claferwiki</a>). The release also includes the Choco3-based instance generator and optimizer, which; however, does not yet support the new features of the language.<br />
<br />
Binary builds are available from <a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions">Clafer Tools - Binary Distributions</a>.<br />
<br />
The <a href="http://gsd.uwaterloo.ca/clafer-tools-bin/2015.07.27-Antkiewicz-Clafer-0.4.0.ppsx">Clafer 0.4.0 PowerPoint Slide Show</a> summarizes the improvements included in this release.<br />
<br />
Major changes include:<br />
<ul>
<li>Fixed the grammar and extended the type system to properly support super types,  primitive value reference types, complex reference types, primitive type  reference refinements. See the test case <a href="https://github.com/gsdlab/clafer/blob/typeSystem/test/positive/mergeExpAndSetExp.cfr">mergeExpAndSetExp.cfr</a> and a subset of the test case supported by Alloy <a href="https://github.com/gsdlab/clafer/blob/master/test/positive/mergeExpAndSetExpAlloy.cfr">mergeExpAndSetExpAlloy.cfr</a>. </li>
<li>Added support for redefinition in Alloy-based IG. See <a href="https://github.com/gsdlab/clafer/blob/namedRefs/test/positive/redefinition.cfr">redefinition.cfr</a> test case.</li>
<li>Removed Alloy4.1 support. The mode <code>-m=alloy</code> means Alloy4.2 by default.</li>
<li>Removed XML mode (<code>-m=xml</code>). The JSON output (<code>-m=json</code>) is more comprehensive and it contains information about quality attributes and objectives.</li>
<li>Removed a redundant <code>--noalloyruncommand</code> option.</li>
<li>Added primitive type <code>double</code> and implemented primitive type coersions. See <a href="https://github.com/gsdlab/clafer/blob/typeSystem/test/positive/primitiveTypesAndCoersions.cfr">primitiveTypesAndCoersions.cfr</a> test case.</li>
<li>Updated <a href="https://github.com/gsdlab/ClaferToolsST">Clafer Tools for Sublime Text 2/3</a>. </li>
</ul>
For detailed changes see pull requests: <a href="https://github.com/gsdlab/clafer/pull/68" target="_blank">Clafer</a>, <a href="https://github.com/gsdlab/claferIG/pull/26" target="_blank">ClaferIG</a>, <a href="https://github.com/gsdlab/claferwiki/pull/11" target="_blank">ClaferWiki</a>, <a href="https://github.com/gsdlab/chocosolver/pull/20" target="_blank">chocosolver</a>, <a href="https://github.com/gsdlab/ClaferChocoIG/pull/12" target="_blank">ClaferChocoIG</a>. <br />
<br />
Previous release <a href="http://www.clafer.org/2015/04/clafer-claferig-claferwiki-chocosolver.html">Clafer, ClaferIG, ClaferWiki, ChocoSolver, and ClaferChocoIG 0.3.10 Released</a>.
