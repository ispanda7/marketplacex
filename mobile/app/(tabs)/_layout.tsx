import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#ee4d2d',
        tabBarInactiveTintColor: '#666',
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'หน้าแรก',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'หมวดหมู่',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'ตะกร้า',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'แชท',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'โปรไฟล์',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="products/[id]"
        options={{
          href: null, // Hide from tab bar
          headerShown: true,
          title: 'รายละเอียดสินค้า',
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          href: null, // Hide from tab bar
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          href: null, // Hide from tab bar
          headerShown: false,
        }}
      />
            <Tabs.Screen
              name="favorites"
              options={{
                href: null, // Hide from tab bar
                headerShown: false,
              }}
            />
            <Tabs.Screen
              name="addresses"
              options={{
                href: null, // Hide from tab bar
                headerShown: false,
              }}
            />
            <Tabs.Screen
              name="addresses/add"
              options={{
                href: null, // Hide from tab bar
                headerShown: false,
              }}
            />
            <Tabs.Screen
              name="addresses/[id]/edit"
              options={{
                href: null, // Hide from tab bar
                headerShown: false,
              }}
            />
            <Tabs.Screen
              name="orders/[id]"
              options={{
                href: null, // Hide from tab bar
                headerShown: false,
              }}
            />
            <Tabs.Screen
              name="seller/[id]"
              options={{
                href: null, // Hide from tab bar
                headerShown: false,
              }}
            />
    </Tabs>
  )
}

