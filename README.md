# SEN Assignment — React Native Calculator

A dark, iOS-style calculator built with React Native and Expo as a software-engineering
course assignment (the Expo app is named `sen-214-assignment`). It does the four basic
operations plus percentage and sign-toggle, keeps a tappable history of the last ten
calculations, and evaluates expressions with a hand-written parser instead of `eval()`.

## Overview

The app is a single screen (`app/index.tsx`) with a large display, the pending expression
above it, and a 5×4 keypad. Pressing an operator stores `"<value> <operator> "` as the
expression; pressing `=` evaluates the full string through the utilities in
`utils/calculatorUtils.ts`, shows the formatted result, and prepends the calculation to
the history. A second, simpler calculator screen exists at `app/calculator.tsx` (same
keypad and logic, no history panel); the root layout registers only `index`, so that
screen is not reachable in the running app as configured.

## Features (verified in code)

- Digits, decimal point (duplicate decimals in one number are rejected), `+`, `-`, `×`, `÷`
- `AC` clear, `⌫` backspace, `%` percentage, `±` sign toggle
- **History panel** — animated open/close (Reanimated spring/timing), last 10 successful
  calculations, tap an entry to reuse its result, clear-all button
- **Safe evaluation** — tokeniser + shunting-yard algorithm with operator precedence
  (`×`/`÷` before `+`/`-`); division by zero and invalid expressions show `Error`
- Result formatting that trims floating-point noise (rounds to 9 decimal places)
- Colour-coded keys (clear/function/operator/equals) via a reusable
  `CalculatorButton` component

## How it works

```mermaid
flowchart TD
    Keys["CalculatorButton keypad"] --> Screen["app/index.tsx state: display, expression, result, history"]
    Screen -->|"digit / decimal"| Guard["canAddCharacter checks"]
    Screen -->|"operator"| Expr["expression = value + operator"]
    Screen -->|"equals"| Eval["evaluateExpression"]
    Eval --> Tokenise["Tokenise numbers and operators"]
    Tokenise --> Shunting["Shunting-yard to postfix"]
    Shunting --> Stack["Stack evaluation"]
    Stack --> Screen
    Screen --> History["History panel - last 10, tap to reuse"]
    Screen --> Display["Display + expression + result"]
```

## Tech stack

- Expo SDK 54, React Native 0.81, React 19, TypeScript
- Expo Router (file-based routing, `main: expo-router/entry`)
- React Native Reanimated for the history panel animation
- ESLint via `eslint-config-expo`

## Project structure

```text
app/
  _layout.tsx            Root stack (index screen, header hidden)
  index.tsx              Calculator with history (the running app)
  calculator.tsx         Simpler calculator variant (not registered in layout)
components/
  CalculatorButton.tsx   Keypad button with type-based styling
utils/
  calculatorUtils.ts     Tokeniser, shunting-yard evaluator, formatting helpers
assets/images/           Expo icon/splash assets
app.json                 Expo configuration (name, slug, scheme, icons)
```

## Running it

```bash
npm install
npm start          # Expo dev server; scan the QR code with Expo Go
npm run android    # open on Android emulator/device
npm run ios        # open on iOS simulator/device
npm run web        # run in the browser
npm run lint       # ESLint
```

(`reset-project` also exists in `package.json`, but it is the stock Expo template script
that moves the app aside — don't run it unless you want a blank project.)

## What I practised

- Modelling a small state machine (display vs. pending expression vs. reset-on-next-digit)
  with React hooks
- Writing a real expression parser — tokenising, precedence, postfix evaluation — rather
  than reaching for `eval()`
- Componentising repeated UI (one button component, five visual types)
- Animating layout with Reanimated shared values

## Limitations

- One binary operation at a time from the keypad: pressing a second operator replaces the
  pending expression rather than chaining (the parser itself handles longer expressions).
- No parentheses, scientific functions, or keyboard input.
- History is in-memory only — it resets when the app restarts; nothing is persisted.
- No tests; the parser in `calculatorUtils.ts` is the obvious candidate for unit tests.
- `app/calculator.tsx` duplicates most of `index.tsx` and is dead code as routed.
