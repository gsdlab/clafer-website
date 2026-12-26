---
title: "New paper \"Clafer: Lightweight Modeling of Structure, Behaviour, and Variability\""
date: 2019-01-06
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
shortTitle: "Lightweight Modeling of Structure, Behaviour, and Variability\""
summary: "Our new paper \"Clafer: Lightweight Modeling of Structure, Behaviour, and Variability\" has been published in the journal The Art, Science, and Engineering of Programming."
year: "2019"
month: "01"
postSlug: "by-micha-antkiewicz-jan-6-2019-our-new"
legacyPath: "/2019/01/by-micha-antkiewicz-jan-6-2019-our-new.html"
---
Our new paper "<a href="https://programming-journal.org/2019/3/2/" target="_blank">Clafer: Lightweight Modeling of Structure, Behaviour, and Variability</a>" has been published in the journal The Art, Science, and Engineering of Programming. <i></i><br />
<i><br /></i>
<i><b>Abstract</b></i><br />
<br />
Embedded software is growing fast in size and complexity, leading to intimate mixture of complex architectures and complex control. Consequently, software specification requires modeling both structures and behaviour of systems. Unfortunately, existing languages do not integrate these aspects well, usually prioritizing one of them. It is common to develop a separate language for each of these facets<br />
<br />
In this paper, we contribute Clafer: a small language that attempts to tackle this challenge. It combines rich structural modeling with state of the art behavioural formalisms. We are not aware of any other modeling language that seamlessly combines these facets common to system and software modeling.<br />
<br />
We show how Clafer, in a single unified syntax and semantics, allows capturing feature models (variability), component models, discrete control models (automata) and variability encompassing all these aspects. The language is built on top of first order logic with quantifiers over basic entities (for modeling structures) combined with linear temporal logic (for modeling behaviour). On top of this semantic foundation we build a simple but expressive syntax, enriched with carefully selected syntactic expansions that cover hierarchical modeling, associations, automata, scenarios, and Dwyer’s property patterns.<br />
<br />
We evaluate Clafer using a power window case study, and comparing it against other notations that substantially overlap with its scope (SysML, AADL, Temporal OCL and Live Sequence Charts), discussing benefits and perils of using a single notation for the purpose.<i><br /></i><br />
<br />
<b>NOTE</b>: Behavioral Clafer does not currently have reasoning capabilities. The compiler implements the syntax of the language and it can desugar the syntactic sugar and produce HTML rendering. For the instance generation and multi-objective optimization capabilities, it's best to use the static Clafer 0.4.5, which works best with all instance generators and web tools.
