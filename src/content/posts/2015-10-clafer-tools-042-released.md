---
title: "Clafer Tools 0.4.2.1 Released"
date: 2015-11-03
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
version: "0.4.2.1"
summary: "This is a simultaneous release of all Clafer Tools. Binary builds are available from Clafer Tools - Binary Distributions. Clafer compiler, release pull request (0.4.2), hotfix (0.4.2.1)."
year: "2015"
month: "10"
postSlug: "clafer-tools-042-released"
legacyPath: "/2015/10/clafer-tools-042-released.html"
---
This is a simultaneous release of all Clafer Tools.<br />
<br />
Binary builds are available from&nbsp;<a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions">Clafer Tools - Binary Distributions</a>.<br />
<br />
<a href="https://github.com/gsdlab/clafer/tree/0.4.2.1" target="_blank">Clafer compiler</a>, release <a href="https://github.com/gsdlab/clafer/pull/74" target="_blank">pull request</a>&nbsp;(0.4.2), <a href="https://github.com/gsdlab/clafer/compare/0.4.2...0.4.2.1" target="_blank">hotfix</a> (0.4.2.1).<br />
<ul>
<li>added <a href="https://github.com/gsdlab/clafer/blob/develop/doc/CheatSheet.md" target="_blank">CheatSheet</a> and generated syntax documentation <a href="https://github.com/gsdlab/clafer/blob/develop/doc/clafer.pdf" target="_blank">clafer.pdf</a>.</li>
<li>Added minimum and maximum of a set operators <code>min</code> and <code>max</code>.</li>
<li>Changed syntax of objectives to <code> &lt;&lt; minimize ... &gt;&gt;</code> and <code>&lt;&lt; maximize ... &gt;&gt;</code>. The old syntax <code>&lt;&lt; min ... &gt;&gt;</code> and <code>&lt;&lt; max ... &gt;&gt;</code> still works but it is now deprecated.</li>
<li>Changed precedence of if/then/else so that nested expressions do not need to be in parens.&nbsp;See <a href="https://github.com/gsdlab/clafer/issues/73" target="_blank">issue #73</a>.</li>
<li>Implemented ability for <a href="https://github.com/gsdlab/clafer/issues/67" target="_blank">top-level abstract clafer to extend a nested abstract clafer #67</a>. See <a href="https://github.com/gsdlab/clafer/blob/develop/test/positive/gi67-extending-nested-abstract.cfr" target="_blank">test case</a>.</li>
<li>Added generation of assertions for Choco.</li>
<li>Added validation with Choco and GraphVis to <code>-v</code>.</li>
<li>Use Haskell <a href="https://github.com/commercialhaskell/stack" target="_blank">stack</a>.</li>
</ul>
<a href="https://github.com/gsdlab/claferIG/tree/0.4.2.1" target="_blank">Alloy-based instance generator</a>, release <a href="https://github.com/gsdlab/claferIG/pull/29" target="_blank">pull request</a>&nbsp;(0.4.2),&nbsp;<a href="https://github.com/gsdlab/claferIG/compare/0.4.2...0.4.2.1" target="_blank">hotfix</a>&nbsp;(0.4.2.1).<br />
<div>
<ul>
<li>Use Haskell <a href="https://github.com/commercialhaskell/stack" target="_blank">stack</a>.</li>
</ul>
<div>
<a href="https://github.com/gsdlab/chocosolver/tree/0.4.2" target="_blank">Choco-based instance generator and multi-objective optimizer</a>, release&nbsp;<a href="https://github.com/gsdlab/chocosolver/pull/19" target="_blank">pull request</a>&nbsp;(0.4.2), release&nbsp;<a href="https://github.com/gsdlab/chocosolver/pull/22" target="_blank">pull request</a>&nbsp;(0.4.2.1).<br />
<br />
0.4.2 <br />
<ul>
<li>Integrated and extended the CLI from ClaferChocoIG project. <a href="https://github.com/gsdlab/ClaferChocoIG" target="_blank">ClaferChocoIG is now discontinued</a>.</li>
<li>Added setStrategy.</li>
<li>Ported to the latest Choco3/develop.</li>
<li>Added minimum/maximum of a set with a default value.</li>
<li>Added range/domain restriction.</li>
<li>Added common subexpression elimination.</li>
<li>Fixed <a href="http://www.clafer.org/2015/06/inheritance-of-group-cardinality.html" target="_blank">group cardinality inheritance to match ClaferIG and semantics since 0.3.9</a>.</li>
<li>Use a ternary constraint for if/then/else.</li>
<li>Improved symmetry breaking.</li>
<li>Improved inverse relations.</li>
<li>Improved sum propagator.</li>
<li>Added assertions.</li>
<li>Added continuous integration <a href="https://travis-ci.org/gsdlab/chocosolver/" target="_blank">Travis CI</a>.</li>
<li>Fixed modulo operator.</li>
</ul>
0.4.2.1<br />
<ul>
<li>Many optimizations</li>
<li>Improved symmetry breaking</li>
<li>Restore strategies "smaller" and "larger"</li>
<li>New command line options: time, noprint, dataFile</li>
<li>Ported to the latest Choco3/develop </li>
</ul>
<ul>
</ul>
<a href="https://github.com/gsdlab/claferwiki/tree/0.4.2.1" target="_blank">Claferwiki</a>, release&nbsp;<a href="https://github.com/gsdlab/claferwiki/pull/13" target="_blank">pull request</a>&nbsp;(0.4.2),&nbsp;<a href="https://github.com/gsdlab/claferwiki/compare/0.4.2...0.4.2.1" target="_blank">hotfix</a>&nbsp;(0.4.2.1).<br />
<ul>
<li>Use Haskell <a href="https://github.com/commercialhaskell/stack" target="_blank">stack</a>.</li>
</ul>
<a href="https://github.com/gsdlab/ClaferToolsUICommonPlatform/tree/0.4.2" target="_blank">ClaferToolsUICommonPlatform</a>, release&nbsp;<a href="https://github.com/gsdlab/ClaferToolsUICommonPlatform/pull/3" target="_blank">pull request</a>&nbsp;(0.4.2).<br />
<ul>
<li>Added excluding variants in the feature and quality matrix, <a href="https://github.com/gsdlab/ClaferMooVisualizer/issues/23" target="_blank">issue #23</a>.</li>
</ul>
<a href="https://github.com/gsdlab/ClaferMooVisualizer/tree/0.4.2" target="_blank">ClaferMOOVisualizer</a>, release&nbsp;<a href="https://github.com/gsdlab/ClaferMooVisualizer/pull/24" target="_blank">pull request</a>&nbsp;(0.4.2).<br />
<ul>
<li>Added&nbsp;excluding variants in the&nbsp;feature and quality matrix,&nbsp;<a href="https://github.com/gsdlab/ClaferMooVisualizer/issues/23" target="_blank">issue #23</a>.</li>
</ul>
<a href="https://github.com/gsdlab/ClaferConfigurator/tree/0.4.2" target="_blank">ClaferConfigurator</a>, release&nbsp;<a href="https://github.com/gsdlab/ClaferConfigurator/compare/0.4.1...0.4.2" target="_blank">diff</a>&nbsp;(0.4.2).<br />
<ul>
<li>Added&nbsp;excluding variants in the&nbsp;feature and quality matrix,&nbsp;<a href="https://github.com/gsdlab/ClaferMooVisualizer/issues/23" target="_blank">issue #23</a>.</li>
</ul>
<a href="https://github.com/gsdlab/ClaferIDE/tree/0.4.2" target="_blank">ClaferIDE</a>, release&nbsp;<a href="https://github.com/gsdlab/ClaferIDE/compare/0.4.1...0.4.2" target="_blank">diff</a>&nbsp;(0.4.2).<br />
<br />
<a href="https://github.com/gsdlab/ClaferToolsST/tree/0.4.2" target="_blank">ClaferToolsST</a>, release <a href="https://github.com/gsdlab/ClaferToolsST/compare/0.4.1...0.4.2" target="_blank">diff</a> (0.4.2), release <a href="https://github.com/gsdlab/ClaferToolsST/commit/78a350d7cc4a2fe7521d8009fbd16519507de927" target="_blank">commit</a> 0.4.2.1.</div>
</div>
