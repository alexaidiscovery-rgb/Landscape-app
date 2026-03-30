import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { TextField } from '@/components/forms/TextField';
import { ChipSelect } from '@/components/forms/ChipSelect';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { Card } from '@/components/layout/Card';
import { Palette, Spacing } from '@/constants/design';
import { CAPTURE_MODES, PROPERTY_TYPES, SERVICE_TEMPLATES } from '@/constants/capture';
import { useJobs } from '@/providers/JobProvider';
import { useRouter } from 'expo-router';

const initialServices: string[] = ['Mulch & bed redefine'];

export const CaptureScreen = () => {
  const { addJob } = useJobs();
  const router = useRouter();
  const [jobName, setJobName] = useState('New Enhancement Walk');
  const [clientName, setClientName] = useState('Client TBD');
  const [propertyType, setPropertyType] = useState(PROPERTY_TYPES[0]);
  const [captureMode, setCaptureMode] = useState(CAPTURE_MODES[0]);
  const [acreage, setAcreage] = useState('1.0');
  const [services, setServices] = useState(initialServices);
  const [notes, setNotes] = useState('Add calibration shots + utility locates.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = jobName.length > 3 && clientName.length > 3;

  const handleSubmit = async () => {
    if (!canSubmit || isSubmitting) return;
    setIsSubmitting(true);
    const parsedAcreage = Number(acreage) || 0;
    await addJob({
      name: jobName,
      clientName,
      propertyType,
      acreage: parsedAcreage,
      captureMode,
      requestedServices: services,
      notes,
      nextAction: 'Schedule guided walk and upload media.',
    });
    setIsSubmitting(false);
    router.push('/media');
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Capture a new job" subtitle="Guided intake aligned with MVP scope" />
      <Card>
        <TextField label="Job / property name" value={jobName} onChangeText={setJobName} />
        <TextField label="Client" value={clientName} onChangeText={setClientName} />
        <TextField label="Property type" value={propertyType} onChangeText={setPropertyType} />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <TextField
              label="Acreage"
              value={acreage}
              onChangeText={setAcreage}
              keyboardType="decimal-pad"
              helperText="Approximate is fine — refine after measurement"
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label="Capture mode" value={captureMode} onChangeText={setCaptureMode} />
          </View>
        </View>
        <Text style={styles.label}>Requested services</Text>
        <View style={styles.chipWrap}>
          <ChipSelect options={SERVICE_TEMPLATES} value={services} onChange={setServices} />
        </View>
        <TextField label="Notes" value={notes} onChangeText={setNotes} multiline textAlignVertical="top" style={{ minHeight: 80 }} />
        <PrimaryButton label={isSubmitting ? 'Saving…' : 'Start guided capture'} onPress={handleSubmit} disabled={!canSubmit || isSubmitting} />
      </Card>

      <Card>
        <SectionHeader title="Capture checklist" subtitle="Pulled from scope + PRD" />
        <Text style={styles.checklistItem}>• Coverage heatmap target ≥ 90% before upload.</Text>
        <Text style={styles.checklistItem}>• Include calibration marker or tape pull for scale.</Text>
        <Text style={styles.checklistItem}>• Capture LiDAR/AR pass when slopes or grade changes exist.</Text>
        <Text style={styles.checklistItem}>• Tag utility conflicts + restricted zones in notes.</Text>
      </Card>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.md,
  },
  label: {
    fontWeight: '600',
    marginBottom: Spacing.sm,
    color: Palette.night,
  },
  checklistItem: {
    marginBottom: 6,
    color: '#1f2937',
  },
});
