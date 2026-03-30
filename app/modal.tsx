import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Palette, Spacing } from '@/constants/design';

const bullets = [
  'Guided capture with calibration + coverage targets (Scope §Core Pillars).',
  'Cloud photogrammetry + LiDAR fusion delivering ±3% accuracy (PRD §Non-Functional).',
  'Material assemblies and BOM output tied to supplier catalogs (Brief §Pillar 3).',
  'Proposal builder with branded exports + CRM sync (Scope §Sales & Delivery).',
  'Privacy controls: on-device redaction + retention windows (PRD §Privacy).',
];

export default function ScopeModal() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>MVP Scope highlights</Text>
      <Text style={styles.subtitle}>Pulled from the brief, scope doc, and PRD.</Text>
      {bullets.map((line) => (
        <View key={line} style={styles.bulletRow}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.body}>{line}</Text>
        </View>
      ))}
      <Text style={styles.footer}>See reports/ for the full docs.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Palette.forest,
  },
  subtitle: {
    color: '#475569',
  },
  bulletRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  bullet: {
    color: Palette.forest,
    fontSize: 20,
  },
  body: {
    color: Palette.night,
    flex: 1,
  },
  footer: {
    marginTop: Spacing.lg,
    fontSize: 12,
    color: '#475569',
  },
});
