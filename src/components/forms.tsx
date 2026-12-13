import {
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
  useRef,
  useState,
} from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";

import { colors, fonts, layout, noOutline, s } from "../theme";
import { Icon } from "./Icon";
import { AppText, BulgeShape, Card, cardStyle, PressableScale } from "./ui";

type InputProps = TextInputProps & {
  label: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function InputCard({
  label,
  error,
  leading,
  trailing,
  multiline,
  style,
  ...rest
}: InputProps) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  return (
    <View>
      <Pressable onPress={() => input.current?.focus()} accessible={false}>
        <Card
          style={[
            styles.field,
            multiline && inputCardStyles.multiline,
            error ? styles.invalid : null,
          ]}
        >
          {leading}
          <View style={styles.body}>
            <AppText size={9} line={12} color={colors.muted}>
              {label}
            </AppText>
            <TextInput
              ref={input}
              accessibilityLabel={label}
              multiline={multiline}
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.primary}
              maxFontSizeMultiplier={1.2}
              textAlignVertical={multiline ? "top" : "center"}
              {...rest}
              style={[
                inputCardStyles.input,
                multiline ? inputCardStyles.paragraph : null,
                noOutline,
                style,
              ]}
            />
          </View>
          {trailing}
        </Card>
      </Pressable>
      <FieldError message={error} />
    </View>
  );
}

type SelectProps = {
  label: string;
  value: string;
  onPress: () => void;
  leading?: ReactNode;
  strong?: boolean;
  gap?: number;
  error?: string;
};

const inputCardStyles = StyleSheet.create({
  multiline: { minHeight: s(141), alignItems: "flex-start", paddingTop: s(16) },
  input: {
    fontFamily: fonts.regular,
    fontSize: s(14),
    color: colors.ink,
    padding: 0,
    marginTop: s(3),
    height: s(20),
    includeFontPadding: false,
  },
  paragraph: {
    height: undefined,
    minHeight: s(86),
    fontSize: s(11),
    lineHeight: s(14),
    marginTop: s(16),
  },
});

/** Card that opens a picker: caption, value and the design's filled triangle. */
export function SelectCard({
  label,
  value,
  onPress,
  leading,
  strong,
  gap = 8,
  error,
}: SelectProps) {
  return (
    <View>
      <PressableScale
        accessibilityLabel={`${label}: ${value}`}
        onPress={onPress}
        style={[
          cardStyle,
          styles.field,
          { gap: s(gap) },
          error ? styles.invalid : null,
        ]}
      >
        {leading}
        <View style={styles.body}>
          <AppText size={9} line={12} color={colors.muted}>
            {label}
          </AppText>
          <AppText
            size={14}
            line={18}
            weight={strong ? "semibold" : "regular"}
            numberOfLines={1}
            style={{ marginTop: s(3) }}
          >
            {value}
          </AppText>
        </View>
        <View style={selectCardStyles.caret}>
          <Icon name="dropdown" size={s(14)} />
        </View>
      </PressableScale>
      <FieldError message={error} />
    </View>
  );
}

const selectCardStyles = StyleSheet.create({
  caret: { paddingRight: s(4) },
});

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <AppText size={10} color={colors.danger} style={fieldErrorStyles.error}>
      {message}
    </AppText>
  );
}

const fieldErrorStyles = StyleSheet.create({
  error: { marginTop: s(5), marginLeft: s(16) },
});

/** Password field with the show / hide toggle. */
export function PasswordInput(props: ComponentProps<typeof InputCard>) {
  const [hidden, setHidden] = useState(true);
  return (
    <InputCard
      {...props}
      secureTextEntry={hidden}
      autoCapitalize="none"
      autoCorrect={false}
      leading={<Icon name="lock" size={s(20)} color={colors.primary} />}
      trailing={
        <PressableScale
          accessibilityLabel={hidden ? "Show password" : "Hide password"}
          onPress={() => setHidden(!hidden)}
          hitSlop={10}
        >
          <Icon
            name={hidden ? "eyeOff" : "eye"}
            size={s(18)}
            color={colors.muted}
          />
        </PressableScale>
      }
    />
  );
}

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  trailing?: ReactNode;
};

export function SearchField({
  value,
  onChange,
  placeholder,
  trailing,
}: SearchFieldProps) {
  return (
    <View style={[cardStyle, searchFieldStyles.search]}>
      <Icon name="search" size={s(18)} color={colors.primary} />
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        maxLength={100}
        returnKeyType="search"
        style={[searchFieldStyles.searchFieldInput, noOutline]}
      />
      {!!value && (
        <PressableScale
          accessibilityLabel="Clear search"
          onPress={() => onChange("")}
          hitSlop={10}
        >
          <Icon name="close" size={s(16)} color={colors.muted} />
        </PressableScale>
      )}
      {trailing}
    </View>
  );
}

type OptionGroupProps<T extends string> = {
  label?: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

const searchFieldStyles = StyleSheet.create({
  search: {
    marginHorizontal: layout.gutter,
    height: s(48),
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    paddingHorizontal: s(16),
  },
  searchFieldInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: s(13),
    color: colors.ink,
    padding: 0,
  },
});

/** A labelled set of pill choices, used for priority, status and filters. */
export function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: OptionGroupProps<T>) {
  return (
    <View>
      {!!label && (
        <AppText size={11} color={colors.muted} style={optionGroupStyles.label}>
          {label}
        </AppText>
      )}
      <View style={optionGroupStyles.row}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <PressableScale
              key={option.value}
              haptic
              disabled={disabled}
              accessibilityState={{ selected: active, disabled }}
              onPress={() => !active && onChange(option.value)}
              style={[
                optionGroupStyles.segment,
                active && optionGroupStyles.active,
              ]}
            >
              <AppText
                size={12}
                weight={active ? "semibold" : "regular"}
                color={active ? colors.white : colors.primary}
              >
                {option.label}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

type FilterChipsProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

const optionGroupStyles = StyleSheet.create({
  label: { marginBottom: s(8) },
  row: { flexDirection: "row", flexWrap: "wrap", gap: s(10) },
  segment: {
    flexGrow: 1,
    height: s(36),
    paddingHorizontal: s(14),
    borderRadius: s(11),
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  active: { backgroundColor: colors.primary },
});

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
}: FilterChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={filterChipsStyles.scroll}
      contentContainerStyle={filterChipsStyles.filterChipsRow}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <PressableScale
            key={option.value}
            haptic
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={filterChipsStyles.chip}
          >
            <BulgeShape
              color={active ? colors.primary : colors.primarySoft}
              radius={s(10)}
              bulge={1.5}
            />
            <AppText
              size={14}
              weight={active ? "semibold" : "regular"}
              color={active ? colors.white : colors.primary}
            >
              {option.label}
            </AppText>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

const filterChipsStyles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  filterChipsRow: { paddingHorizontal: layout.gutter, gap: s(12) },
  chip: {
    height: s(34),
    minWidth: s(66),
    paddingHorizontal: s(24),
    alignItems: "center",
    justifyContent: "center",
  },
});

// Styles used by more than one component
const styles = StyleSheet.create({
  field: {
    minHeight: s(63),
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    paddingHorizontal: s(16),
    paddingVertical: s(11),
  },
  invalid: { borderWidth: 1, borderColor: colors.danger },
  body: { flex: 1 },
});
