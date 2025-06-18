# Exam Project – MQTT-Based Film Chat Extension

## Overview

This project extends the Lab 5 solution to allow **multiple reviewers** to select the same public film for review, and to enable **real-time chat between reviewers** using **MQTT over WebSockets**. No message persistence is implemented, as per the exam requirements.

## Design Choices

### MQTT Topics

- Each film has a **dedicated MQTT topic** for chat messages:

  ```
  /chats/<filmId>
  ```

- Example: If a film has ID `3`, the MQTT topic used is `/chats/3`.

### MQTT Messages

Messages are sent as JSON objects with the following schema:

```json
{
  "reviewer": "Frank",
  "reviewerId": 2,
  "timestamp": "2025-06-04T15:45:00Z",
  "message": "Let’s focus on the ending scene."
}
```

### Publisher

- A message is published to the topic `/chats/<filmId>` when the reviewer sends a chat message.
- The message is sent using:

  ```js
  client.publish(`/chats/${filmId}`, JSON.stringify(message), {
    qos: 0,
    retain: false,
  });
  ```

### Subscriber

- When a reviewer navigates to the "Public to Review" page, the client subscribes to `/chats/<filmId>` for every assigned film.

- The MQTT client is created using:

  ```js
  mqtt.connect("ws://localhost:8080", options);
  ```

- On receiving a message, the client appends it to the film-specific chat window.

### Retention Policy

- **`retain: false`**: No message is stored on the broker. Reviewers only receive messages **when they are online and subscribed**.
- This matches the assignment rule: messages must be exchanged **only via MQTT** and **not stored**.

### QoS

- **QoS 0** (at most once) was selected:

  - Messages are delivered only once if the recipient is connected.
  - No delivery guarantees.
  - Lightweight and minimal overhead — ideal for temporary, real-time messaging.

## UI & UX Features

### Chat Styling

- Messages from the current user appear **on the right** with a blue bubble.
- Messages from others appear **on the left** with a light gray bubble.
- If a user is the sender:

  - **✓** indicates the message was sent.

### Auto Scroll on New Message

- The chat panel **automatically scrolls to the bottom** on each new message using:

  ```js
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);
  ```

### Chat Notification

- For clearity we show an alert:

  > Only users currently in this chat will receive your message.

## Why This Design

- Per-film MQTT topics ensure messages are scoped correctly.
- Using `retain: false` and `QoS 0` ensures no persistence, per requirements.
- WebSocket + MQTT allow full real-time experience without modifying the database schema.

## Result

- Multiple reviewers can select the same film.
- They can chat in real-time without any stored messages.
- The implementation strictly adheres to the exam constraints.

---

Prepared by: _Alireza Khalili_
Date: _18/06/2025_
