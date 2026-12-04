// Flex layout, usable as a bare class (`rui-stack`) or through the Stack component.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
export const stackCss = `
:where(.rui-stack) {
  display: flex;
  flex-direction: var(--rui-stack-direction, column);
  flex-wrap: var(--rui-stack-wrap, nowrap);
  gap: var(--rui-stack-gap, 0.75rem);
  align-items: var(--rui-stack-align, stretch);
  justify-content: var(--rui-stack-justify, flex-start);
}
/* Custom properties inherit: a nested stack must not take its parent's settings. */
:where(.rui-stack) > * {
  --rui-stack-direction: initial;
  --rui-stack-wrap: initial;
  --rui-stack-gap: initial;
  --rui-stack-align: initial;
  --rui-stack-justify: initial;
}
`
