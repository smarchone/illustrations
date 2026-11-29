// The worlds in play. worlds.html shows them all; runner.html and scroll.html pick one at random per life.
// Add a world: drop a file in worlds/ and list it here.
CD.WORLD_FILES = ["1-baseline", "2-color-drains", "3-seasons", "4-birds"];
for (const f of CD.WORLD_FILES) document.write(`<script src="worlds/${f}.js"><\/script>`);
