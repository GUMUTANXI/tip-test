# Inside the lab

## The physical model

Each slot is 0.10 m from its neighbor. The beam starts horizontally, with the beam’s own center of mass at the pivot. The illustrated weights represent point masses at their mounting marks. The sign convention is positive for right-side descent.

For downward forces and a horizontal beam the net starting torque is

```text
τ = g (m_right r_right − m_left r_left)
```

At release both sides have the same gravitational acceleration. Integer mass-times-slot products give the exact tilt direction. The displayed comparisons use kg·cm. To obtain SI torque for a side at release, multiply the displayed product by 9.81 and divide by 100.

The animation uses a 1/120 s semi-implicit Euler step. Inertia includes the two point masses and a symmetric beam contribution of 0.10 kg·m². The model accounts for the cosine of the current angle, a damping term and a coefficient of restitution of 0.13 at stops near ±11.75°. The stops limit travel. Playback timing is for readability. Use the initial direction to compare turning effects.

Each wrench problem uses forces perpendicular to the lever arm at the instant of application. Force in newtons multiplied by the perpendicular distance in centimeters gives torque in N·cm.

## Choosing an experiment

For each fixed pair of masses there are 25 placements. A placement in the first challenge succeeds when the mass-only forecast and the physical outcome differ. In the second challenge both the masses and the distances must differ and the products must match. The second hint searches all valid solutions. It minimizes the number of weights moved, favors visibly different tipping predictions over a tie, and then compares total displacement.

Across the five sets, 40 of the 125 first-challenge placements separate the forecasts. Seven of the 125 second-challenge placements balance the unequal masses. A student can reach any of those placements with arrow controls.

## Verification

Run `node tests/math.cjs` to check the 250 placements, solution reachability, minimum move counts, tilt direction, finite motion and the six wrench cases. Each wrench case has a unique best push. Both shortcuts, picking the largest force or picking the greatest distance alone, fail.

For end-to-end browser checks use a Python environment with Playwright and Chromium installed. The scripts use Playwright’s managed Chromium when available. Set `TIP_TEST_CHROMIUM` to a system Chromium executable if needed.

```sh
python3 tests/journey.py -390 1366 320 1280
python3 tests/layout.py
```

Negative widths select the Chinese interface in the journey test. The journey covers a failed prediction, hint use, a separating experiment, balance, a reason error, transfer on retry, note export and a fresh set. The layout sweep exercises 37 widths, six screen states and both languages. These tests check functional behavior and layout. A learning study is still needed.
