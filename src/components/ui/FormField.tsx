import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { useLanguage } from '../../i18n';
import { AppInput, type AppInputProps } from './AppInput';

export function FormField<T extends FieldValues>({
  control,
  name,
  ...props
}: AppInputProps & {
  control: Control<T>;
  name: FieldPath<T>;
}) {
  const { localize } = useLanguage();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <AppInput
          {...props}
          value={typeof field.value === 'string' ? field.value : ''}
          ref={field.ref}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={
            fieldState.error?.message && localize(fieldState.error.message)
          }
        />
      )}
    />
  );
}
