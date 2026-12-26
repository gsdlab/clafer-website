---
title: "Behavioral Clafer"
date: 2017-03-21
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
summary: "Behavioral Clafer was finally merged into develop, which means it will be part of the next release: 0.5.0."
year: "2017"
month: "03"
postSlug: "behavioral-clafer"
legacyPath: "/2017/03/behavioral-clafer.html"
---
Behavioral Clafer was finally <a href="https://github.com/gsdlab/clafer/pull/56" rel="nofollow" target="_blank">merged into develop</a>, which means it will be part of the next release: 0.5.0.<br />
<br />
That is a huge step for Clafer because it adds capability of modeling how the structures evolve over time. In that context, all possible instances of a static Clafer model can be considered as all possible snapshots (statespace) of a dynamic model. Also, the constraints in a static model can be considered as global invariants in a dynamic model.<br />
<br />
The <a href="http://t3-necsis.cs.uwaterloo.ca/clafermodels/" target="_blank">Clafer Model Wiki</a> and the Clafer Tools (<a href="http://t3-necsis.cs.uwaterloo.ca:8092/" target="_blank">Visualizer</a>, <a href="http://t3-necsis.cs.uwaterloo.ca:8093/" target="_blank">Configurator</a>, and <a href="http://t3-necsis.cs.uwaterloo.ca:8094/" target="_blank">IDE</a>) have been updated to use the 0.5.0 version; however, there is currently no reasoning support for the behavioral constructs. The models can only be compiled, desugared, and rendered to HTML.<br />
<br />
We added two example models to showcase the behavioural modeling style:<br />
<ul>
<li><a href="http://t3-necsis.cs.uwaterloo.ca:8091/Behavioral/WebSocketProtocol" rel="" target="_blank">Simplified Web Socket Protocol</a> - a simple model showcasing state modeling, trace specification, and the intended traces.</li>
<li><a href="http://t3-necsis.cs.uwaterloo.ca:8091/Behavioral/PowerWindow" target="_blank">Power Window</a> - a complex model showcasing modeling structure and behaviour with variability: feature modeling, component modeling, statemachine modeling, variability in behaviour using alphabet variability, inheritance, and strategy pattern, and (safety) properties. </li>
</ul>
<br />
<br />
<br />
