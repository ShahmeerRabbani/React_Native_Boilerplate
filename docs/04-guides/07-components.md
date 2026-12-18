---
title: Components
---

# Components

Use these shared components to build screens with consistent typography, colors, spacing and loading states. The examples assume a screen under `src/pages/<feature>/`. Pass your own state and event handlers where shown.

## AppText

Use `AppText` for headings, labels and body copy. It accepts React Native `Text` props, including `numberOfLines`, `selectable` and accessibility labels. The default is `variant="body"` with `tone="text"`.

```tsx
import { AppText } from '../../components/ui/AppText';

<AppText variant="hero" accessibilityRole="header">
  Welcome back
</AppText>
<AppText variant="title">Your profile</AppText>
<AppText variant="section">Personal information</AppText>
<AppText>Update your name or photo.</AppText>
<AppText variant="label" tone="success">Profile saved</AppText>
<AppText variant="caption" tone="muted" numberOfLines={1}>
  Last updated today
</AppText>
```

The six variants use the typography scale in `src/theme/theme.ts`. Use `hero` (32) for a welcome message, `title` (22) for a page, `section` (17) for a group, `body` (15) for paragraphs, `label` (14) for controls and `caption` (12) for supporting text.

Choose a theme-aware tone from `text`, `muted`, `primary`, `onPrimary`, `danger` and `success`. Use `onPrimary` on a primary background. A custom `style` overrides the variant or tone.

```tsx
import { useLanguage } from '../../i18n';

const { t } = useLanguage();

<AppText variant="title">{t('Home')}</AppText>
<AppText tone="danger" accessibilityLiveRegion="polite">
  {errorMessage}
</AppText>
```

## Screen wrapper

Start a page with `ScreenWrapper`. It handles safe areas, the theme background, language direction and the offline banner. Enable `keyboard` for forms, `tab` inside bottom tabs and `fillContent` when the scroll content should fill the available height.

```tsx
import { ScreenWrapper } from '../../components/layout/ScreenWrapper';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppCard } from '../../components/ui/AppCard';
import { AppText } from '../../components/ui/AppText';

export function ProfilePage({ onBack }: { onBack: () => void }) {
  return (
    <ScreenWrapper keyboard>
      <AppHeader title="Profile" subtitle="Your account" onBack={onBack} />
      <AppCard>
        <AppText variant="label">Name</AppText>
        <AppText>Sam Rivera</AppText>
      </AppCard>
    </ScreenWrapper>
  );
}
```

Set `scroll={false}` when a child such as `FlatList` owns scrolling. This mode does not add the offline banner, so render `OfflineBanner` yourself. The layout module also exports `pageStyles.row`, `pageStyles.stack` and `pageStyles.fill`.

## AppHeader and AppCard

Pass `title` to `AppHeader`. Omit `onBack` to hide the back arrow. The arrow reverses automatically for Arabic. Add `onPress` and an accessible label to make an `AppCard` interactive.

```tsx
<AppHeader title="Settings" onBack={navigation.goBack} />
<AppCard onPress={openProfile} accessibilityLabel="Edit profile">
  <AppText variant="section">Personal information</AppText>
  <AppText tone="muted">Name, phone and photo</AppText>
</AppCard>
```

## Inputs

Use `AppInput` for controlled text. Its label doubles as the default placeholder. Pass `showLabel` for a visible label, `hint` for helper text and `error` for validation feedback.

```tsx
import { AppInput } from '../../components/ui/AppInput';

<AppInput
  label="Email"
  showLabel
  keyboardType="email-address"
  autoCapitalize="none"
  value={email}
  onChangeText={setEmail}
  hint="Use your work address."
/>
```

Use `FormField` with React Hook Form. The field binds the value, blur handler and error message to the form. The `password` prop adds a visibility toggle.

```tsx
import { FormField } from '../../components/ui/FormField';
import Mail from 'lucide-react-native/icons/mail';
import Lock from 'lucide-react-native/icons/lock';

<FormField control={control} name="email" label="Email" icon={Mail} />
<FormField control={control} name="password" label="Password" icon={Lock} password />
```

## OTPInput

The verification field converts Arabic and Persian digits to ASCII, removes other characters and keeps up to six digits. Check the length before submitting.

```tsx
import { OTPInput } from '../../components/ui/OTPInput';
import { AppButton } from '../../components/ui/AppButton';

<OTPInput value={code} onChange={setCode} onSubmit={verify} />
<AppButton title="Verify code" disabled={code.length !== 6} onPress={verify} />
```

## Buttons

Use `AppButton` for actions. The default variant is `primary`. Both `loading` and `disabled` prevent additional presses.

```tsx
<AppButton title="Save" onPress={save} loading={saving} />
<AppButton title="Cancel" variant="outline" onPress={close} />
<AppButton title="Skip" variant="quiet" onPress={skip} />
<AppButton title="Delete account" variant="danger" onPress={confirmDelete} />
```

## Checkbox, SwitchRow and Options

Import these controls from `Controls.tsx`. Use `format` to change the displayed label while keeping the selected value stable.

```tsx
import { Checkbox, SwitchRow, Options } from '../../components/ui/Controls';

<Checkbox label="Remember me" value={remember} onChange={setRemember} />
<SwitchRow label="Notifications" value={enabled} onChange={setEnabled} />
<Options
  values={['en', 'es', 'fr', 'ar'] as const}
  selected={language}
  format={code => languageNames[code]}
  onChange={changeLanguage}
/>
```

Import `languageNames` from `src/i18n` and get `language` and `changeLanguage` from `useLanguage()`. The selected language persists across restarts.

## AppImage and Avatar

Use `AppImage` with bundled artwork or a public image URI. Give it dimensions and set `fit` to `cover` or `contain`. Pass a descriptive `label` for meaningful images.

```tsx
import { AppImage, Avatar, sampleArtwork } from '../../components/ui/AppImage';

<AppImage
  source={sampleArtwork(0)}
  label="Blue landscape framed by a golden arch"
  style={{ width: '100%', height: 180 }}
  fit="cover"
/>
<Avatar name="Sam Rivera" avatar="1" size={64} />
<Avatar name="Sam Rivera" size={48} />
```

Avatar values `"0"`, `"1"` and `"2"` select demo artwork. A local file or content URI previews a picked image. Without a supported image, the avatar shows the first initial.

## SettingsRow and SocialRow

Use `SettingsRow` for a tappable setting or pass a custom `trailing` control. Use `last` to hide the final divider. `SocialRow` reports the selected provider. Connect your own Google, Facebook or Apple sign-in handler.

```tsx
import User from 'lucide-react-native/icons/user';
import { SettingsRow } from '../../components/ui/SettingsRow';
import { SocialRow } from '../../components/ui/SocialRow';

<SettingsRow icon={User} label="Edit profile" onPress={openProfile} last />
<SocialRow onSelect={provider => signInWith(provider)} />
```

## Skeleton loaders

Choose a `ScreenSkeleton` shape for the page being loaded. Use `SkeletonBlock` for an individual placeholder.

```tsx
import { ScreenSkeleton, SkeletonBlock } from '../../components/ui/Skeleton';

<ScreenSkeleton kind="home" />
<SkeletonBlock height={16} width="65%" round={8} />
```

Use `home` for a greeting, search and cards, `profile` for an avatar and identity, `form` for fields and a button, or `row` for a single setting.

## States

The `Feedback.tsx` module provides empty, error, success and offline UI. A scrolling `ScreenWrapper` already includes `OfflineBanner`. Add it manually with `scroll={false}` or in a custom layout.

```tsx
import { EmptyState, ErrorState, InlineFeedback } from '../../components/ui/Feedback';

if (error) return <ErrorState error={error} retry={refetch} />;
if (!items.length) return <EmptyState message="No orders yet." />;

<InlineFeedback type="success" message="Profile saved" />
```

## ToastHost

The app mounts `ToastHost` once in `src/App.tsx`. Import the helpers in a screen or service. The optional second argument sets the title.

```tsx
import { showSuccess, showError, showInfo, toast } from '../../services/toast';

showSuccess('Your changes were saved.');
showError('Please try again.', 'Upload failed');
showInfo('Your download has started.');
toast.dismiss();
```

Call one helper for each event. Use `InlineFeedback` when a message should stay visible next to a field.

## Wireframe blocks

Use `Box`, `Line`, `SearchBar`, `SectionTitle`, `Card` and `Row` from `src/components/ui/Wireframe.tsx` to try a layout before connecting real content.

```tsx
<SearchBar value={query} onChangeText={setQuery} onSubmit={search} />
<SectionTitle title="Recent orders" action="View all" onAction={openOrders} />
<Row onPress={openOrder} />
<Card onPress={openItem} width="48%" />
<Box height={120} />
<Line width="70%" />
```
