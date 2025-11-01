import * as Contacts from "expo-contacts";
import { Linking } from "react-native";

// Check if WhatsApp is installed
async function isOnWhatsApp() {
  return await Linking.canOpenURL("whatsapp://send");
}

// Check if Telegram is installed
async function isOnTelegram() {
  return await Linking.canOpenURL("tg://msg");
}

export async function getDeviceContacts() {
  const { status } = await Contacts.requestPermissionsAsync();

  if (status !== "granted") {
    console.log("Permission denied for contacts");
    return [];
  }

  const { data } = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Image],
  });

  if (!data.length) return [];

  // Check once if the apps are installed
  const [whatsappAvailable, telegramAvailable] = await Promise.all([
    isOnWhatsApp(),
    isOnTelegram(),
  ]);

  return data.map((contact) => {
    const services = [];
    if (contact.phoneNumbers && contact.phoneNumbers.length > 0) {
      services.push("sms");
      if (whatsappAvailable) services.push("whatsapp");
      if (telegramAvailable) services.push("telegram");
    }
    return {
      id: contact.id,
      name: contact.name,
      phoneNumbers: contact.phoneNumbers?.map((p) => p.number) || [],
      avatar: contact.imageAvailable
        ? { uri: contact.image?.uri }
        : {
            uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(
              contact.name || "Unknown"
            )}`,
          },
      services,
    };
  });
}
