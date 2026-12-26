---
title: "How to run Gitit from a Cabal sandbox?"
date: 2014-07-24
author: "Michał Antkiewicz"
authorUrl: "http://gsd.uwaterloo.ca/mantkiew"
summary: "Some Haskell projects, such as Gitit, dynamically load Haskell modules which implement plugins. ClaferWiki is one such a plugin for Gitit."
year: "2014"
month: "07"
postSlug: "how-to-run-gitit-from-cabal-sandbox"
legacyPath: "/2014/07/how-to-run-gitit-from-cabal-sandbox.html"
---
Some Haskell projects, such as <a href="http://gitit.net/">Gitit</a>, dynamically load Haskell modules which implement plugins. <a href="http://github.com/gsdlab/claferwiki">ClaferWiki</a> is one such a plugin for Gitit. To have Gitit load the ClaferWiki plugin, one must specify the following in the <code>gitit.cnf</code> file<br />
<pre><code>plugins: Network.Gitit.Plugin.ClaferWiki</code></pre>Gitit will then search for the module <code>ClaferWiki</code> in the user and global package registries. However, when the plugin is installed in a Cabal sandbox, it will not be found.<br />
<br />
UPDATE (Feb 10, 2015): the <code>claferwiki.sh</code> script now provides an option <code>--sandbox</code>.<br />
<br />
<a name='more'></a>Gitit is normally run using the command<br />
<pre><code>gitit -f gitit.cnf</code></pre>In order to make the cabal sandbox visible to Gitit, it must be started in the sandbox environment using the command <code>cabal exec</code> (you'll need <code>cabal install &gt;= 1.20</code>) as follows:<br />
<pre><code>cabal exec gitit -- -f gitit.cnf</code></pre>This command must be executed in a directory (or a child of thereof) which contains the file <code>cabal.sandbox.config</code>, which points to the location of the sandbox. The <code>--</code> delimiter indicates the beginning of the target command arguments. Any arguments for <code>cabal exec</code> itself must be provided before the <code>--</code> delimiter.<br />
<br />
NOTE: The examples below show a simplified process for Linux only. For instructions for other platforms and about installing the dependencies (GLPK, etc.), see the <a href="http://github.com/gsdlab/clafer/#README">README</a>.<br />
<br />
<h3>Example: installing ClaferWiki from Hackage and running it from a Cabal sandbox</h3><br />
This shows the fully manual process. In some folder of your choice, e.g., <code>mywiki</code>, execute the following: <br />
<pre><code>
cd mywiki
cabal update
cabal sandbox init
cabal install claferwiki
</code></pre>Then create a default Gitit configuration file: <br />
<pre><code>gitit --print-default-config &gt; gitit.cnf</code></pre>In the config file modify the port number and specify the plugins as follows:<br />
<pre><code>port: 8091
plugins: Network.Gitit.Plugin.ClaferWiki</code></pre>Finally run the wiki:<br />
<pre><code>
cabal exec gitit -- -f gitit.cnf
</code></pre><br />
Note: to use the CSS for clafer, you must add the following line to the file <code>static/css/custom.css</code>:<br />
<br />
<pre><code>
@import url("clafer.css"); /* for syntax highlighting for Clafer */
</code></pre><br />
<br />
<section id="example-building-clafer-and-claferwiki-from-source-and-running-it-from-a-cabal-sandbox"> <h3>Example: building ClaferWiki from source and running it from a Cabal sandbox</h3><br />
Using this process you'll get a customized Gitit with the Clafer logo and the help page such as the <a href="http://t3-necsis.cs.uwaterloo.ca:8091/">Clafer Model Wiki</a>. <br />
<pre><code>git clone http://github.com/gsdlab/claferwiki
cd claferwiki
make init
cabal install</code></pre>Here, <code>make init</code> creates a sandbox in <code>../.clafertools-cabal-sandbox/</code> and installs all dependencies, including Clafer, from Hackage.<br />
At this point, we're ready to create a live ClaferWiki instance, for example, in a folder <code>mywiki</code>: <pre><code>make install to=mywiki</code></pre>This command copies the preconfigured <code>gitit.cnf</code> file, Clafer logo, and preloads the wiki with some initial content, including the help page. We can then run it as described before: <pre><code>
cd mywiki
cabal exec gitit -- -f gitit.cnf 
</code></pre>If the wiki starts up correctly (see <code>http://localhost:8091</code>), it can be run it in background under <code>nohup</code> as follows:<br />
<pre><code>nohup "cabal exec gitit -- -f gitit.cnf" &amp;</code></pre><b>Note:</b> The above assumes that the folder <code>mywiki</code> is a child of the claferwiki and because of that the sandbox will be found. Otherwise, when installing to a different location, e.g., a folder <code>~/mywiki</code>, the sandbox must be initialized to point to the existing sandbox where gitit and ClaferWiki (e.g., assume folder <code>~/.clafertools-cabal-sandbox/</code>) were installed as follows:  <pre><code>
cd mywiki
cabal sandbox init --sandbox=~/.clafertools-cabal-sandbox
cabal exec gitit -- -f gitit.cnf 
</code></pre></section>
