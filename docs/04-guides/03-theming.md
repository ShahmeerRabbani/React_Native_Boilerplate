---
title: Theming
---

# Theming

All design tokens are in `src/theme/theme.ts`: light and dark colors, `spacing`, `radius` and `typography`.

## Use the theme

```tsx
const { colors, isDark } = useTheme();

<View style={{ backgroundColor: colors.surface, padding: spacing.md }} />
```

## Text styles

```tsx
<AppText variant="title">Heading</AppText>
<AppText tone="muted">Secondary text</AppText>
```

Variants: `hero`, `title`, `section`, `body`, `label`, `caption`.

## Brand color

The palette is neutral. Change `primary` and `onPrimary` in both the light and dark objects.

Users pick System, Light or Dark in Settings. The choice is saved on the device.
