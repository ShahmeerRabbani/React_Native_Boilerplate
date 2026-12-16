---
title: Components
---

# Components

## Inputs

```tsx
<FormField control={control} name="email" label="Email" icon={Mail} />
<FormField control={control} name="password" label="Password" icon={Lock} password />
```

`label` is used as the placeholder. Pass `showLabel` to show it above the field. `hint` adds helper text.

## Buttons

```tsx
<AppButton title="Save" onPress={save} loading={saving} />
<AppButton title="Cancel" variant="outline" onPress={close} />
```

Variants: `primary`, `outline`, `quiet`, `danger`.

## Screen wrapper

```tsx
<ScreenWrapper keyboard>{children}</ScreenWrapper>
```

## Skeleton loaders

```tsx
<ScreenSkeleton kind="home" />
```

| `kind` | Shape |
| --- | --- |
| `home` | Greeting, search, banner, categories, cards |
| `profile` | Avatar, name, email |
| `form` | Avatar choices, inputs, button |
| `row` | One settings row |

## Wireframe blocks

`Box`, `Line`, `SearchBar`, `SectionTitle`, `Card` and `Row` from `components/ui/Wireframe.tsx` build placeholder layouts.

## States

`EmptyState`, `ErrorState`, `InlineFeedback` and `OfflineBanner`.
