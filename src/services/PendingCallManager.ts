import AsyncStorage from "@react-native-async-storage/async-storage";

export interface PendingAnsweredCallPayload {
    sessionId: string;
    raw: any;
    storedAt: number;
}

let inMemoryPending: PendingAnsweredCallPayload | null = null;
const STORAGE_KEY = "pendingAnsweredCall";

export async function setPendingAnsweredCall(payload: PendingAnsweredCallPayload) {
    inMemoryPending = payload;
    try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch { }
}

export async function consumePendingAnsweredCall(): Promise<PendingAnsweredCallPayload | null> {
    if (inMemoryPending) {
        const tmp = inMemoryPending;
        inMemoryPending = null;
        try {
            await AsyncStorage.removeItem(STORAGE_KEY);
        } catch { }
        return tmp;
    }
    try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
            await AsyncStorage.removeItem(STORAGE_KEY);
            const parsed: PendingAnsweredCallPayload = JSON.parse(raw);
            inMemoryPending = null;
            return parsed;
        }
    } catch { }
    return null;
}

export function isPendingStale(p: PendingAnsweredCallPayload, maxAgeMs = 2 * 60 * 1000) {
    return Date.now() - p.storedAt > maxAgeMs;
}
