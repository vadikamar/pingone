// scripts/Linking.js
import * as Linking from "expo-linking";

export const openApp = (service, phoneNumber) => {
  const links = {
    whatsapp: `https://wa.me/${phoneNumber}`,
    telegram: `https://t.me/${phoneNumber}`,
    sms: `sms:${phoneNumber}`,
  };

  const url = links[service];
  if (url) {
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open link:", err)
    );
  } else {
    console.warn("Unsupported service:", service);
  }
};
