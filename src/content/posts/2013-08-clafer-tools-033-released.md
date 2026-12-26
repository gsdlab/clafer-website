---
title: "Clafer Tools 0.3.3 Released"
date: 2013-08-15
author: "Michał Antkiewicz"
version: "0.3.3"
summary: "Download binaries for Clafer and ClaferIG SPLC'13 papers: Clafer Tools for Product Line Engineering, Visualization and Exploration of Optimal Variants in Product Line Engineering."
year: "2013"
month: "08"
postSlug: "clafer-tools-033-released"
legacyPath: "/2013/08/clafer-tools-033-released.html"
---
<b><i>&nbsp;</i> </b><br />
<a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions"><b>Download binaries for Clafer and ClaferIG</b></a><br />
<br />
SPLC'13 papers:<br />
<a href="http://gsd.uwaterloo.ca/node/519"><i>Clafer Tools for Product Line Engineering</i></a>, 
<br />
<a href="http://gsd.uwaterloo.ca/node/528"><i>Visualization and Exploration of Optimal Variants in Product Line Engineering</i></a>.

<br />
<br />
Clafer Tools 0.3.3 is a simultaneous release of the Clafer 
<br />
<ul>
<li><a href="https://github.com/gsdlab/clafer#readme">compiler</a></li>
<li><a href="https://github.com/gsdlab/claferIG#readme">instance generator</a></li>
<li><a href="https://github.com/gsdlab/claferwiki#readme">wiki</a></li>
<li><a href="https://github.com/gsdlab/ClaferConfigurator#readme">configurator</a></li>
<li><a href="https://github.com/gsdlab/claferMooStandalone#readme">multi-objective optimizer</a></li>
<li><a href="https://github.com/gsdlab/claferMooVisualizer#readme">MOO visualizer and explorer</a></li>
</ul>
projects.The binary distributions of the compiler and instance generator are available for <a href="http://gsd.uwaterloo.ca/clafer-tools-binary-distributions"><b>download</b></a>. The other tools are either in Python or JavaScript and they do not require binary builds - they can be installed by downloading from the source code repositories.<br />
The following are links to public live demo installations of 
<br />
<ul>
<li><a href="http://gsd.uwaterloo.ca:5001/">ClaferWiki</a></li>
<li><a href="http://gsd.uwaterloo.ca:5002/">ClaferMooVisualizer</a></li>
<li><a href="http://gsd.uwaterloo.ca:5003/">ClaferConfigurator</a></li>
</ul>
The live demos are still running 0.3.2 but will be upgraded asap. The 0.3.3 release is massive in size. Overall, it contains many new features, bug fixes, and big performance improvements.<br />
<br />
<b>Noteworthy Changes</b>
<br />
Clafer (<a href="https://github.com/gsdlab/clafer/pull/35/commits">commits</a>)
<br />
<ul>
<li>fixed if-then-else type resolution</li>
<li>improved error reporting for lexer, layout resolver, parser, and compiler errors</li>
<li>fixed default cardinality of grouped clafers</li>
<li>fixed 'sum' to use sum quantifier in Alloy</li>
<li>added attributed feature models check</li>
<li>added a powerful scope computation strategy based on linear programming</li>
<li>added scope computation strategy options: none, simple, full</li>
<li>fixed HTML rendering errors</li>
<li>included the Ecore2Clafer translator</li>
<li>fixed typing for unions</li>
<li>added a parameter to skip code generation for goals/objectives</li>
</ul>
ClaferIG (<a href="https://github.com/gsdlab/claferIG/pull/12/commits">commits</a>)
<br />
<ul>
<li>added JSON output of instance data</li>
<li>added automatic adjustment of bitwidth for a model</li>
<li>fixed displaying of strings-string literals from the models are properly displayed</li>
<li>improved the 'claferModel' command which now shows the model together with scopes and UnSAT core markers</li>
<li>IG now does not crach for models with goals </li>
<li>some compiler options can now be passed directly to IG</li>
</ul>
ClaferWiki (<a href="https://github.com/gsdlab/claferwiki/pull/1/commits">commits</a>)
<br />
<ul>
<li>fixed download links - downloaded files now have page names</li>
<li>the wiki plugins are now a proper cabal package</li>
<li>improved situation with race conditions</li>
</ul>
Clafer Configurator (<a href="https://github.com/gsdlab/ClaferConfigurator/pull/2/commits">commits</a>)
<br />
<ul>
<li>added help system - welcome help and pages for each window</li>
<li>the configurator no longer crashes for models with goals</li>
<li>added attributed feature model check, if not, displays an error</li>
<li>constraints representing current filters (feature selections and eliminations) can be copy pasted from the view Constraints.
</li>
</ul>
ClaferMoo Visualizer (<a href="https://github.com/gsdlab/claferMooVisualizer/pull/1/commits">commits</a>)
<br />
<ul>
<li>added help system - welcome help and pages for each window</li>
<li>added feature subtree collapse in feature matrix</li>
<li>improved graph resizing</li>
</ul>
<b>Detailed changelogs for release 0.3.3</b>
<br />
Clafer <a href="http://gsd.uwaterloo.ca:8888/questions/scope:all/sort:activity-desc/tags:v0.3.3,clafer/page:1/">new features and bug fixes</a>
<br />
ClaferIG <a href="http://gsd.uwaterloo.ca:8888/questions/scope:all/sort:activity-desc/tags:v0.3.3,claferig/page:1/">new features and bug fixes</a>
<br />
ClaferConfigurator <a href="http://gsd.uwaterloo.ca:8888/questions/scope:all/sort:activity-desc/tags:v0.3.3,claferconfigurator/page:1/">new features and bug fixes</a>
<br />
ClaferWiki <a href="http://gsd.uwaterloo.ca:8888/questions/scope:all/sort:activity-desc/tags:v0.3.3,claferwiki/page:1/">new features and bug fixes</a>
<br />
ClaferMOO <a href="http://gsd.uwaterloo.ca:8888/questions/scope:all/sort:activity-desc/tags:v0.3.3,clafermoo/page:1/">new features and bug fixes</a>
<br />
ClaferMOOVisualizer <a href="http://gsd.uwaterloo.ca:8888/questions/scope:all/sort:activity-desc/tags:v0.3.3,clafermooviz/page:1/">new features and bug fixes</a>
