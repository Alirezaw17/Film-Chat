# Exam Project – MQTT-Based Film Chat Extension

## Description

**Film-Chat** is a full-stack web application that lets multiple reviewers collaborate on shared public films and chat with one another in **real time**. It extends a classic Film Manager platform with a live, non-persistent messaging layer built on **MQTT over WebSockets**, plus a presence system that shows which reviewers are currently online.

The **frontend** is a single-page application built with **React 18** and **Vite**, using **React Router** for navigation, **React-Bootstrap / Bootstrap 5** and **Semantic UI React** for the UI, and **MQTT.js** to publish and subscribe to per-film chat topics (`/chats/<filmId>`) directly from the browser over a WebSocket connection to a **Mosquitto** broker. Messages use **QoS 0** with `retain: false`, so nothing is stored — reviewers only receive messages while online and subscribed.

The **backend** is a **Node.js / Express** REST API defined with **OpenAPI (Swagger)** via `oas3-tools`. It uses **Passport.js** (local strategy) with **express-session** cookie sessions for authentication, **bcrypt** for password hashing, **SQLite3** for persistence, and **AJV** JSON-Schema validation on request bodies. Alongside the REST layer, the server runs a raw **`ws` WebSocket server** for broadcasting user login/logout presence events, and an **MQTT client** that publishes retained per-film reviewer-status messages to the broker.

**Tech stack:** React 18, Vite, React Router, React-Bootstrap, Bootstrap 5, Semantic UI React, MQTT.js, Node.js, Express, OpenAPI/Swagger, Passport.js, express-session, bcrypt, SQLite3, AJV JSON Schema, `ws` (WebSocket), Mosquitto (MQTT broker), MQTT over WebSockets.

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
