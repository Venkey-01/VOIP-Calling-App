import { Platform } from "react-native";
import notifee, { AndroidImportance } from "@notifee/react-native";

const CHANNEL_ID = "default";

async function ensureChannel(): Promise<string | undefined> {
    if (Platform.OS !== "android") return undefined;
    return notifee.createChannel({
        id: CHANNEL_ID,
        name: "Default",
        lights: true,
        vibration: true,
        importance: AndroidImportance.HIGH,
    });
}

export async function displayLocalNotification(remoteMessage: any) {
    try {
        const { notification = {}, data = {} } = remoteMessage || {};
        const title = notification?.title || data?.title || "Notification";
        const body = notification?.body || data?.body || "";

        if (Platform.OS === "ios") {
            await notifee.requestPermission();
        }

        const channelId = await ensureChannel();

        await notifee.displayNotification({
            title,
            body,
            data,
            android: channelId
                ? {
                    channelId,
                    pressAction: { id: "default" },
                    importance: AndroidImportance.HIGH,
                    smallIcon: "ic_launcher",
                }
                : undefined,
        });
    } catch (error) {
        console.error("[LocalNotificationHandler] Failed to display notification", error);
    }
}
