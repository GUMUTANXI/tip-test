# Tip Test

**Can you design an experiment that proves a robot wrong?**

A bilingual balance puzzle about torque, evidence and the limits of a lucky answer. Designed for learners aged 11–15. One HTML file runs the whole lab offline.

![A learner has moved the lighter weight out until the robots disagree.](media/02-Counterexample.png)

[Teacher guide](docs/TEACHING.md) · [Print classroom checks](docs/Tip-Test-Classroom.pdf) · [Model and verification](docs/MODEL.md)

## Try it

Download [index.html](index.html) using GitHub’s **Download raw file** button and open the saved file in a browser. The first lesson opens in English. Choose **中文** to switch to Simplified Chinese at any point. No installation, API key or sign-in is required.

1. Start with the two weights equally far from the pivot. Both robots give the same prediction for different reasons. Test it.
2. Keep both masses. Change one distance until the robots disagree, then make a prediction of your own.
3. In the second challenge, try to balance two unequal masses when one robot looks only at mass and the other only at distance.
4. Move to a wrench. Pick the strongest turning effect and give the reason. An unexpected result opens another problem with different numbers.

Drag either weight, tap a numbered mark or use the arrow controls. With a distance reading focused, use the arrow keys or Home and End. The lab respects reduced-motion preferences. Notes include the tested setup, predictions, outcome and hint use. They stay in memory until a reload or a fresh set. Use **Save lab notes** for a plain-text copy.

## For a class

Five problem sets are available under **Teacher guide → Choose a problem set**. A fragment such as `#en3` or `#zh3` opens the third set in the indicated language. No student responses are encoded in these links. The [classroom plan](docs/TEACHING.md) suggests a short paired activity and a way to measure transfer without collecting names.

## Reproduce the build

The checked-in page is ready to use. To rebuild after a source edit, use Python 3.9+ and its standard library. To test the mathematical cases, use Node.js 18+.

```sh
python3 build.py
python3 build.py --check
node tests/math.cjs
```

The build embeds the CSS, JavaScript, original vector drawings and fonts. It requires no package downloads. The optional UI checks use Python Playwright and Chromium. See [verification](docs/MODEL.md) for steps.

## Credits

The lab uses original SVG illustrations and deterministic JavaScript rules. OpenAI Codex assisted substantially with design, implementation, artwork, testing and documentation. No language model is called by the running page. Bricolage Grotesque and DM Sans are distributed under the SIL Open Font License. The original notices are in [licenses](licenses/).

The [balance-scale research discussion](https://doi.org/10.3389/fpsyg.2021.702524) and [OpenStax chapter on torque](https://openstax.org/books/college-physics-2e/pages/9-2-the-second-condition-for-equilibrium) provide background. There has been no classroom trial of this prototype.
