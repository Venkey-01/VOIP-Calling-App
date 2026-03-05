import { Platform, AppState } from "react-native";
import notifee, {
    AndroidImportance,
    AndroidCategory,
    EventType,
} from "@notifee/react-native";
import { CometChat } from "@cometchat/chat-sdk-react-native";
import { setPendingAnsweredCall } from "./PendingCallManager";

// react-native-callkeep has been removed because its native Java module
// auto-registers a PhoneAccount on startup using TelecomManager, which throws
// a SecurityException on strict OEM devices (OPPO/Mediatek). We now use
// notifee full-screen intents + action buttons for incoming call UI.

const CALL_CHANNEL_ID = "com.floxlyapp.voip_calls";
const CALL_NOTIFICATION_ID = "incoming_call";

class VoipNotificationHandler {
    channelId = "";
    isRinging = false;
    isAnswered = false;
    pendingAcceptance = false;
    callerId = "";
    msg: any = {};
    private listenersAttached = false;

    async createNotificationChannel() {
        this.channelId = await notifee.createChannel({
            id: CALL_CHANNEL_ID,
            name: "Incoming Calls",
            lights: true,
            vibration: true,
            importance: AndroidImportance.HIGH,
            sound: "ringtone",
        });
    }

    async initialize(): Promise<void> {
        if (Platform.OS === "android") {
            await this.createNotificationChannel();
        }
        this.setupEventListeners();
    }

    setupEventListeners() {
        if (this.listenersAttached) return;
        this.listenersAttached = true;

        // Handle notifee foreground events (answer / decline buttons)
        notifee.onForegroundEvent(({ type, detail }) => {
            if (type === EventType.ACTION_PRESS) {
                if (detail.pressAction?.id === "answer") {
                    this.handleAnswer();
                } else if (detail.pressAction?.id === "decline") {
                    this.handleDecline();
                }
            }
        });

        // Handle notifee background events (when app is in background/killed)
        notifee.onBackgroundEvent(async ({ type, detail }) => {
            if (type === EventType.ACTION_PRESS) {
                if (detail.pressAction?.id === "answer") {
                    await this.handleAnswer();
                } else if (detail.pressAction?.id === "decline") {
                    await this.handleDecline();
                }
            }
        });
    }

    async displayCallAndroid(incomingMsg?: any) {
        if (incomingMsg) {
            this.msg = incomingMsg;
        }

        if (this.isAnswered || this.pendingAcceptance) return;

        await this.initialize();

        this.isRinging = true;
        const callerName = this.msg?.senderName || "Incoming Call";

        await notifee.displayNotification({
            id: CALL_NOTIFICATION_ID,
            title: "📞 Incoming Call",
            body: `${callerName} is calling...`,
            android: {
                channelId: CALL_CHANNEL_ID,
                importance: AndroidImportance.HIGH,
                category: AndroidCategory.CALL,
                fullScreenAction: {
                    id: "default",
                },
                sound: "ringtone",
                vibrationPattern: [300, 500],
                ongoing: true,
                autoCancel: false,
                smallIcon: "ic_launcher",
                actions: [
                    {
                        title: "✅ Answer",
                        pressAction: { id: "answer", launchActivity: "default" },
                    },
                    {
                        title: "❌ Decline",
                        pressAction: { id: "decline" },
                    },
                ],
            },
        });
    }

    private async handleAnswer() {
        if (this.isAnswered) return;
        this.isRinging = false;
        this.isAnswered = true;
        await notifee.cancelNotification(CALL_NOTIFICATION_ID);

        const sessionID = this.msg?.sessionId;
        if (!sessionID) return;

        try {
            const loggedInUser = await CometChat.getLoggedinUser().catch(() => null);

            if (!loggedInUser) {
                this.pendingAcceptance = true;
                await setPendingAnsweredCall({
                    sessionId: sessionID,
                    raw: this.msg,
                    storedAt: Date.now(),
                });
                return;
            }

            await CometChat.acceptCall(sessionID);
        } catch (error: any) {
            if (error?.code !== "ERR_CALL_USER_ALREADY_JOINED") {
                console.warn("[VoIP] acceptCall failed:", error);
            }
        } finally {
            this.pendingAcceptance = false;
        }
    }

    private async handleDecline() {
        this.isRinging = false;
        await notifee.cancelNotification(CALL_NOTIFICATION_ID);

        const sessionID = this.msg?.sessionId;
        if (sessionID) {
            const loggedInUser = await CometChat.getLoggedinUser().catch(() => null);
            if (loggedInUser) {
                setTimeout(() => {
                    CometChat.rejectCall(sessionID, CometChat.CALL_STATUS.REJECTED).catch(() => { });
                }, 300);
            }
        }

        this.reset();
    }

    async stopRinging() {
        console.log('[VoipNotificationHandler] Stopping ringing...');
        this.isRinging = false;
        try {
            await notifee.cancelNotification(CALL_NOTIFICATION_ID);
        } catch (e) {
            console.warn('[VoipNotificationHandler] Failed to cancel ring notification:', e);
        }
    }

    onAnswerCall = async ({ callUUID }: { callUUID: string }) => {
        await this.handleAnswer();
    };

    endCall = async ({ callUUID }: { callUUID: string }) => {
        if (this.msg?.type === "call") {
            const sessionID = this.msg.sessionId;
            if (this.isAnswered && sessionID) {
                this.isAnswered = false;
                CometChat.endCall(sessionID).catch(() => { });
            } else if (sessionID) {
                const loggedInUser = await CometChat.getLoggedinUser().catch(() => null);
                if (loggedInUser) {
                    setTimeout(() => {
                        CometChat.rejectCall(sessionID, CometChat.CALL_STATUS.REJECTED).catch(() => { });
                    }, 300);
                }
            }
        }

        await this.stopRinging();
        this.reset();
    };

    removeCallDialerWithUUID = (callerId: string) => {
        notifee.cancelNotification(CALL_NOTIFICATION_ID).catch(() => { });
    };

    async displayNotification({
        title,
        body,
        data,
    }: {
        title: string;
        body: string;
        data?: any;
    }) {
        if (Platform.OS === "android" && !this.channelId) {
            await this.createNotificationChannel();
        }
        await notifee.displayNotification({
            title,
            body,
            data,
            android: this.channelId
                ? { channelId: this.channelId, smallIcon: "ic_launcher" }
                : undefined,
        });
    }

    private reset() {
        console.log('[VoipNotificationHandler] Resetting state');
        this.isRinging = false;
        this.isAnswered = false;
        this.pendingAcceptance = false;
        this.callerId = "";
        this.msg = {};
    }
}

export const voipHandler = new VoipNotificationHandler();
