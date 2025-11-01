import React, { useState, useEffect } from 'react';
import { Image } from 'expo-image';
import { FlatList, StyleSheet, TextInput, TouchableOpacity, View, Text } from 'react-native';
import { getDeviceContacts } from '../../scripts/contact';
import { openApp } from '../../scripts/linking';

type NotificationMap = {
  [contactName: string]: {
    [serviceName: string]: boolean;
  };
};

type Contact = {
  id: string;
  name: string;
  avatar: any;
  phoneNumbers?: string[];
  services?: string[]; // Add this line
};

const serviceIcons: Record<string, any> = {
  whatsapp: { uri: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg' },
  telegram: { uri: 'https://upload.wikimedia.org/wikipedia/commons/8/82/Telegram_logo.svg' },
  sms: { uri: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/IOS_Messages_logo.svg' },
};

const mockNotifications: NotificationMap = {
  'John Doe': { whatsapp: true, telegram: false, sms: true },
  'Jane Smith': { whatsapp: false, telegram: true },
};

export default function HomeScreen() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [notifications, setNotifications] = useState(mockNotifications);
  const [search, setSearch] = useState('');

  // ✅ Fetch device contacts dynamically
  useEffect(() => {
    async function loadData() {
      try {
        const contactsData = await getDeviceContacts();
        setContacts(contactsData); // No mapping here
      } catch (error) {
        console.error('Error loading contacts:', error);
      }
    }
    loadData();
  }, []);

  // Filter contacts by search term
  const filteredContacts = contacts.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>PingOne</Text>

      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search"
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredContacts}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.userRow}
          activeOpacity={0.7}
          onPress={() => openApp('whatsapp', item.phoneNumbers?.[0])}
        >
          <Image source={item.avatar} style={styles.avatar} />
          <Text style={styles.userName}>{item.name}</Text>

          <View style={styles.services}>
            {(item.services || []).map((service: string) => (
              <View key={service} style={{ position: 'relative' }}>
                <Image source={serviceIcons[service]} style={styles.serviceIcon} />
                
                {/* ✅ Red dot conditional check */}
                {notifications[item.name?.trim()]?.[service] === true && (
                  <View style={styles.redDot} />
                )}
              </View>
            ))}
          </View>
        </TouchableOpacity>

        )}
        style={styles.userList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 40, paddingHorizontal: 20 },
  header: { fontSize: 28, fontWeight: '600', alignSelf: 'center', marginBottom: 16 },
  searchBox: { backgroundColor: '#f5f5f7', borderRadius: 12, marginBottom: 12, padding: 8 },
  searchInput: { fontSize: 16, padding: 4, backgroundColor: 'transparent' },
  userList: { marginBottom: 16 },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    paddingHorizontal: 4,
  },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  userName: { fontSize: 18, flex: 1 },
  services: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  serviceIcon: { width: 28, height: 28, marginLeft: 4 },
  redDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'red',
  },
});
