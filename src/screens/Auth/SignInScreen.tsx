import { useState } from 'react';
import { SafeAreaView, Text, StyleSheet, View } from 'react-native';
import { useAuth } from '@/providers/AuthProvider';
import { TextField } from '@/components/forms/TextField';
import { PrimaryButton } from '@/components/shared/PrimaryButton';
import { Palette, Spacing } from '@/constants/design';

export const SignInScreen = () => {
  const { signIn, isSigningIn } = useAuth();
  const [email, setEmail] = useState('estimator@evergreen.co');
  const [companyCode, setCompanyCode] = useState('Evergreen Outdoor');

  const handleSubmit = () => {
    signIn(email, companyCode);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.kicker}>Landscaping Measurement Pilot</Text>
        <Text style={styles.title}>Sign in to continue</Text>
        <Text style={styles.subtitle}>Use your company email + pilot code shared in the scope doc.</Text>

        <TextField label="Work email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Pilot company" value={companyCode} onChangeText={setCompanyCode} />

        <PrimaryButton label={isSigningIn ? 'Connecting…' : 'Enter workspace'} onPress={handleSubmit} disabled={isSigningIn} />
        <Text style={styles.helper}>Authentication is mocked for the MVP; replace with real SSO later.</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Palette.sky,
  },
  container: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
    gap: Spacing.md,
  },
  kicker: {
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: Palette.moss,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Palette.forest,
  },
  subtitle: {
    color: Palette.night,
    marginBottom: Spacing.md,
  },
  helper: {
    fontSize: 12,
    color: '#475569',
    marginTop: Spacing.sm,
  },
});
