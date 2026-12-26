---
title: "Clafer Tools 0.3.6.1 Released"
date: 2014-07-22
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
version: "0.3.6.1"
summary: "We are moving to a staged release model. First, Haskell-based tools, including the compiler, IG, and the wiki, followed by backends Choco3-based and Z3-based, finally followed by the web tools."
year: "2014"
month: "07"
postSlug: "clafer-compiler-and-ig-036-released"
legacyPath: "/2014/07/clafer-compiler-and-ig-036-released.html"
---
<i>&nbsp;</i> <br />
We are moving to a staged release model. First, Haskell-based tools, 
including the compiler, IG, and the wiki, followed by backends 
Choco3-based and Z3-based, finally followed by the web tools. This will allow us to make more frequent releases of the core components on which all others depend.<br />
<br />
The binaries for Win, Linux, and Mac can be downloaded from <a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions" target="_blank">Clafer Tools - Binary Distributions</a>. There's also a "portable" distribution for Win which includes preconfigured <a href="http://www.sublimetext.com/2" rel="nofollow" target="_blank">Sublime Text 2</a>.<br />
<br />
For feature modeling, see <a href="http://t3-necsis.cs.uwaterloo.ca:8091/Feature%20Modeling%20using%20Clafer">Guidelines for Feature Modeling using Clafer</a>.<br />
<br />
Clafer Tools 0.3.6.1 is a simultaneous release of the Clafer <br />
<ol>
<li><a href="https://github.com/gsdlab/clafer#readme">compiler</a></li>
<li><a href="https://github.com/gsdlab/claferwiki#readme">wiki</a> (go to the demo instance: <a href="http://t3-necsis.cs.uwaterloo.ca:8091/" target="_blank">Clafer Model Wiki</a>)</li>
<li><a href="https://github.com/gsdlab/claferIG#readme">Alloy-based instance generator</a></li>
<li><a href="https://github.com/gsdlab/chocosolver#readme">Choco3-based instance generator and multi-objective optimizer backend</a></li>
<li><a href="https://github.com/gsdlab/ClaferChocoIG#readme">Choco3-based solver frontend</a></li>
<li><a href="https://github.com/gsdlab/ClaferSMT#readme">Z3-based instance generator and multi-objective optimizer backend and frontend</a></li>
<li><a href="https://github.com/gsdlab/ClaferIDE#readme" target="_blank">Clafer Integrated Development Environment</a> (go to the demo instance: <a href="http://t3-necsis.cs.uwaterloo.ca:8194/">ClaferIDE</a>)</li>
<li><a href="https://github.com/gsdlab/ClaferConfigurator#readme" target="_blank">Clafer Configurator</a> (go to the demo instance: <a href="http://t3-necsis.cs.uwaterloo.ca:8193/">ClaferConfigurator</a>)</li>
<li><a href="https://github.com/gsdlab/ClaferMooVisualizer#readme" target="_blank">Clafer Multi-Objective Optimization Visualizer and Exporer</a> (go to the demo instance: <a href="http://t3-necsis.cs.uwaterloo.ca:8192/">ClaferMooVisualizer</a>)</li>
</ol>
The 0.3.6.1 release is mostly focused on<br />
<ul>
<li>the Choco3-based 
and Z3-based backends,</li>
<li>significant update of the web-based tools user interface (using D3 framework + usability improvements) </li>
<li>compiler fixes. </li>
</ul>
