import React, { useRef, useEffect, useState } from "react";
import { Card, Form, Button, Alert } from "react-bootstrap";

const FilmChat = ({ client, filmId, userId, username, film }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const topic = `/chats/${filmId}`;
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (!client || !filmId) return;

    const handleMessage = (topic, payload) => {
      try {
        const msg = JSON.parse(payload.toString());
        setMessages((prev) => [...prev, msg]);
      } catch (e) {
        console.error("Failed to parse MQTT message:", e);
      }
    };

    client.subscribe(topic, { qos: 0 });
    client.on("message", handleMessage);

    return () => {
      client.unsubscribe(topic);
      client.removeListener("message", handleMessage);
      setMessages([]);
    };
  }, [client, filmId]);

  const sendMessage = () => {
    if (input.trim() === "") return;

    const now = new Date().toISOString();

    const newMessage = {
      reviewer: username,
      reviewerId: userId,
      timestamp: now,
      message: input.trim(),
    };

    client.publish(topic, JSON.stringify(newMessage), {
      qos: 0,
      retain: false,
    });

    setInput("");
  };
  console.log(film);

  return (
    <div className="film-chat my-4">
      <Card>
        <Card.Header>
          <strong>Chat for:</strong> {film?.title ? film.title : "Loading..."}
        </Card.Header>
        <Card.Body>
          <Alert variant="warning" style={{ fontSize: "0.85rem" }}>
            Only users currently in this chat will receive your message.
          </Alert>

          <div
            className="chat-box mb-3"
            style={{
              height: "200px",
              overflowY: "auto",
              border: "1px solid #dee2e6",
              borderRadius: "0.25rem",
              padding: "0.5rem",
              backgroundColor: "#f8f9fa",
            }}
          >
            {messages
              .filter(
                (msg) =>
                  typeof msg.message === "string" && msg.message.trim() !== ""
              )
              .map((msg, idx) => {
                const isOwn =
                  msg.reviewerId === parseInt(sessionStorage.getItem("userId"));

                return (
                  <div
                    key={idx}
                    className={`d-flex mb-2 ${
                      isOwn ? "justify-content-end" : "justify-content-start"
                    }`}
                  >
                    <div
                      style={{
                        backgroundColor: isOwn ? "#3478f6" : "#e4e6eb",
                        color: isOwn ? "white" : "black",
                        padding: "10px 14px",
                        borderRadius: "18px",
                        borderBottomRightRadius: isOwn ? "4px" : "18px",
                        borderBottomLeftRadius: isOwn ? "18px" : "4px",
                        maxWidth: "75%",
                        position: "relative",
                      }}
                    >
                      {!isOwn && (
                        <div className="fw-bold mb-1">{msg.reviewer}</div>
                      )}
                      <span>{msg.message}</span>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: isOwn ? "#d0e0fc" : "#535353",
                          marginTop: "4px",
                          textAlign: "right",
                        }}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        {isOwn && "✓"}
                      </div>
                    </div>
                  </div>
                );
              })}
            <div ref={bottomRef}></div>
          </div>

          <Form
            className="d-flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <Form.Control
              type="text"
              placeholder="Type your message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button variant="primary" onClick={sendMessage}>
              Send
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default FilmChat;
