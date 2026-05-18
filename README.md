# FloxlyApp

FloxlyApp is a full-featured VoIP Calling and Chat application built with React Native and Expo. It integrates real-time communications, push notifications, and a robust backend.

## Features

- **Real-Time Chat & VoIP Calling:** Powered by the [CometChat](https://www.cometchat.com/) SDK (`@cometchat/calls-sdk-react-native`, `@cometchat/chat-sdk-react-native`, `@cometchat/chat-uikit-react-native`).
- **Firebase Backend:** Utilizing Firebase for Authentication, Firestore database, Storage, and Cloud Messaging (FCM) for reliable backend services.
- **Social Login:** Supports Google Sign-In out-of-the-box (`@react-native-google-signin/google-signin`).
- **Push Notifications:** Deeply integrated background notifications using `@notifee/react-native` and Firebase Messaging.
- **Navigation:** Smooth screen transitions with `@react-navigation/native-stack` and `@react-navigation/bottom-tabs`.

## Tech Stack

- **Framework:** [React Native](https://reactnative.dev/) (v0.76) & [Expo](https://expo.dev/) (v52)
- **Language:** TypeScript
- **Backend & Auth:** Firebase
- **Communications:** CometChat SDK, WebRTC

## Getting Started

### Prerequisites
- Node.js (v18+)
- Expo CLI
- Firebase Project configured
- CometChat API keys configured

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables (Firebase config, CometChat API keys).

### Running the App

Start the Expo development server:
```bash
npm start
```

Run on Android:
```bash
npm run android
```

Run on iOS:
```bash
npm run ios
```

## License
MIT License
