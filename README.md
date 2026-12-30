# Celestial Archaeology · R2
Run node build.mjs and serve dist over HTTP. The production document embeds CSS, fonts and Three.js. Source and redistribution licences are under src. No remote runtime dependencies.
Install Playwright and Chromium and run node tests/browser.mjs to test the bundled page. Set PUBLIC_URL=https://lazarus-orbittimeline.vercel.app/ to exercise production without fixture routing.
Historical CV and R1 notes describe earlier commits. The core embed contract is ?embed=1 in an iframe.