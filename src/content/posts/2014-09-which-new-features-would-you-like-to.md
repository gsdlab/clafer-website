---
title: "Which new features would you like to see in Clafer?"
date: 2014-09-25
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
summary: "We are thinking of implementing a few new features for Clafer. We opened a poll on the right, above the \"Blog Archive\". Please vote."
year: "2014"
month: "09"
postSlug: "which-new-features-would-you-like-to"
legacyPath: "/2014/09/which-new-features-would-you-like-to.html"
---
We are thinking of implementing a few new features for Clafer. We opened a poll on the right, above the "Blog Archive". Please vote.<br />
<br />
Here's a brief explanation of the features: <br />
<br />
<a name='more'></a><br />
<ul>
<li><b>redefinition</b><br />Allows for defining a clafer with the same name as the inherited one and restricting it's group cardinality, clafer cardinality, reference type, and bag to set. This is particularly useful for <a href="http://gsd.uwaterloo.ca/node/537" target="_blank">Example-Driven Modeling</a> and specialization in architecture (e.g., Autosar uses it). </li>
</ul>
<ul>
<li><b>module system</b><br />Allows for splitting a large model into smaller ones and also reusing common models. We are currently working on a simplest possible module system that will compile multiple files inside a single namespace.</li>
</ul>
<ul>
<li><b>temporal constraints</b><br />Allow for specifying how model instances can evolve over time. In that view, the current Clafer constraints become simply global invariants. Using temporal constraints one can specify valid sequences of model instances. We're currenlty working on adding LTL constraints to Clafer and some more convenient syntactic sugar for behavior specification patterns and guarded and unguarded transitions.</li>
</ul>
<ul>
<li><b>real numbers</b><br />Allow for reasoning on Real number arithmetic. We're planning on providing support in the ClaferSMT backend.</li>
</ul>
<ul>
<li><b>string constraints</b><br />Allow for constraining the valid values of strings (using equality, prefix, postfix, maybe regexp) and operations on strings such as concatenation.</li>
</ul>
<ul>
<li><b>inverse relation</b><br />Allows for conveniently specifying that two references are mutually inverse.</li>
</ul>
<ul>
<li><b>transitive closure</b><br />Allows for specifying constraints over paths in recursive structures, such as, lists, trees and graphs.</li>
</ul>
We would like to have them all but we must put some priorities. Please choose the ones most important for you.<br />
<br />
Also, please post comments with other feature suggestions not on this list.
