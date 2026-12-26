---
title: "Clafer Tools 0.4.3 Released"
date: 2015-12-22
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
version: "0.4.3"
summary: "This is a simultaneous release of all Clafer Tools. Binary builds are available from Clafer Tools - Binary Distributions. Clafer compiler, release pull request (0.4.3)."
year: "2015"
month: "12"
postSlug: "clafer-tools-043-released"
legacyPath: "/2015/12/clafer-tools-043-released.html"
---
This is a simultaneous release of all Clafer Tools.<br />
<br />
Binary builds are available from&nbsp;<a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions">Clafer Tools - Binary Distributions</a>.<br />
<br />
<a href="https://github.com/gsdlab/clafer/tree/0.4.3" target="_blank">Clafer compiler</a>, release <a href="https://github.com/gsdlab/clafer/pull/81" target="_blank">pull request</a>&nbsp;(0.4.3).<br />
<ul>
<li>added <a href="http://t3-necsis.cs.uwaterloo.ca:8091/Clafer%20Cheat%20Sheet#backend-compatibility" target="_blank">language feature with backend compatibility table</a>,</li>
<li>added support for nested abstract clafers to Choco generator,</li>
<li>added checks for loops in inheritance hierarchy, <a href="https://github.com/gsdlab/clafer/issues/77" target="_blank">issue 77</a>,</li>
<li>fixed an issue with inheritance from a nested abstract clafer which itself has a superclafer, <a href="https://github.com/gsdlab/clafer/issues/78" target="_blank">issue 78</a>,</li>
<li>added min/max to Alloy generator, <a href="https://github.com/gsdlab/clafer/issues/79" target="_blank">issue 79</a>,</li>
<li>removed the unused and outdated python mode <code>-m python,</code></li>
<li>fixed handling paths containing spaces in validation.</li>
</ul>
<a href="https://github.com/gsdlab/claferIG/tree/0.4.3" target="_blank">Alloy-based instance generator</a>, release <a href="https://github.com/gsdlab/claferIG/pull/31" target="_blank">pull request</a>&nbsp;(0.4.3).<br />
<div>
<ul>
<li>revised help messages, <a href="https://github.com/gsdlab/claferIG/issues/28" target="_blank">issue 28</a>,</li>
<li>fix instance output to look like the original model to allow copy/paste from instance to the model for example-driven modeling.</li>
</ul>
<div>
<a href="https://github.com/gsdlab/chocosolver/tree/0.4.3" target="_blank">Choco-based instance generator and multi-objective optimizer</a>, release&nbsp;<a href="https://github.com/gsdlab/chocosolver/pull/26" target="_blank">pull request</a>&nbsp;(0.4.3).<br />
<ul>
<li>ported to the latest Choco3 version 3.3.3,</li>
<li>added support for nested abstract clafers,</li>
<li>added API for specifying ordering of clafers by giving priority <code>branchingPriority([[a,b], [c,d], [e]]);,</code></li>
<li>improved performance, decreased solving time on a model from&nbsp;247 minutes down to 9,&nbsp;see <a href="https://github.com/gsdlab/chocosolver/issues/24#issuecomment-164736464" target="_blank">user's comment</a>,</li>
<li>improved pretty printing of instances to harmonize with ClaferIG,</li>
<li>fixed multiplication/division and overflows handling,</li>
<li>fixed handling of zeroes in division.</li>
</ul>
<ul></ul>
<ul></ul>
<a href="https://github.com/gsdlab/claferwiki/tree/0.4.3" target="_blank">Claferwiki</a>, release&nbsp;<a href="https://github.com/gsdlab/claferwiki/pull/14" target="_blank">pull request</a>&nbsp;(0.4.3).<br />
<br />
<a href="https://github.com/gsdlab/ClaferToolsUICommonPlatform/tree/0.4.3" target="_blank">ClaferToolsUICommonPlatform</a>.<br />
<br />
<a href="https://github.com/gsdlab/ClaferMooVisualizer/tree/0.4.3" target="_blank">ClaferMOOVisualizer</a>.<br />
<br />
<a href="https://github.com/gsdlab/ClaferConfigurator/tree/0.4.3" target="_blank">ClaferConfigurator</a>.<br />
<br />
<a href="https://github.com/gsdlab/ClaferIDE/tree/0.4.3" target="_blank">ClaferIDE</a>.<br />
<br />
<a href="https://github.com/gsdlab/ClaferToolsST/tree/0.4.3" target="_blank">ClaferToolsST</a>, release <a href="https://github.com/gsdlab/ClaferToolsST/compare/0.4.2...0.4.3" target="_blank">diff</a> (0.4.3).<br />
<ul>
<li>fixed the problem with double quotes in tool path,</li>
<li>added a workaround for 32bit Java requirement on Windows for AlloyIG.</li>
</ul>
</div>
</div>
