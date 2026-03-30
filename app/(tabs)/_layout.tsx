import { Tabs } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { Palette } from '@/constants/design';

const tabScreens = [
  { name: 'index', title: 'Dashboard', icon: 'speedometer' },
  { name: 'capture', title: 'Capture', icon: 'camera' },
  { name: 'media', title: 'Media', icon: 'cloud-upload' },
  { name: 'measurements', title: 'Measurements', icon: 'analytics' },
  { name: 'proposals', title: 'Proposals', icon: 'document-text' },
];

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const active = colorScheme === 'dark' ? Palette.meadow : Palette.forest;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: active,
        tabBarStyle: {
          backgroundColor: '#fff',
        },
      }}
    >
      {tabScreens.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon as any} color={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
