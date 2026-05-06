import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/appConstants';
import { ProductProvider } from '../context/ProductContext';

export default function RootLayout() {
  const backgroundColor = COLORS.SECONDARY;
  const textColor = COLORS.TEXT;

  return (
    <ProductProvider>
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: backgroundColor,
            borderBottomWidth: 0,
            shadowOpacity: 0,
            elevation: 0,
          },
          headerTintColor: textColor,
          tabBarStyle: {
            backgroundColor: backgroundColor,
            borderColor: COLORS.BORDER_DARK,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarActiveTintColor: textColor,
          tabBarInactiveTintColor: '#888',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Catálogo',
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons name="manage-search" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="insights"
          options={{
            title: 'Insights',
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons name="space-dashboard" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
      <StatusBar style="light" />
    </ProductProvider>
  );
}
