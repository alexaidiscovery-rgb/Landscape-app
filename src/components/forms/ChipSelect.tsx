import { Pressable, Text, StyleSheet } from 'react-native';
import { Palette, Radius, Spacing } from '@/constants/design';

interface ChipSelectProps {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
}

export const ChipSelect = ({ options, value, onChange }: ChipSelectProps) => {
  const toggle = (option: string) => {
    if (value.includes(option)) {
      onChange(value.filter((item) => item !== option));
    } else {
      onChange([...value, option]);
    }
  };

  return (
    <>
      {options.map((option) => {
        const isSelected = value.includes(option);
        return (
          <Pressable
            key={option}
            onPress={() => toggle(option)}
            style={[styles.chip, isSelected && styles.selected]}
          >
            <Text style={[styles.label, isSelected && styles.selectedLabel]}>{option}</Text>
          </Pressable>
        );
      })}
    </>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Palette.stone,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  selected: {
    backgroundColor: Palette.meadow,
    borderColor: Palette.forest,
  },
  label: {
    color: Palette.night,
  },
  selectedLabel: {
    color: Palette.forest,
    fontWeight: '600',
  },
});
