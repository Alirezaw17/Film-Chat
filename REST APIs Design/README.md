# 📘 Exam Call 3 MQTT – RESTful API Documentation

Base URL: `http://localhost:3001/api`  
Authentication: Session-based (Passport.js)  
Data Format: JSON

---

## 🔐 Authentication

### POST `/users/authenticator`
Authenticate a user and start a session.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
- `200 OK` – on success
- `401 Unauthorized` – invalid credentials


## 🎬 Films

### GET `/films/public`
Get public films (paginated)
**Authentication:** Not required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### GET `/films/public/invited`
Get invited films (assigned to reviewer)
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### GET `/films/private`
Get private films owned by the logged-in user
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### POST `/films`
Create a new film
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### GET `/films/private/:filmId`
Get single private film
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### PUT `/films/private/:filmId`
Update a private film
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### DELETE `/films/private/:filmId`
Delete a private film
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### GET `/films/public/:filmId`
Get single public film
**Authentication:** Not required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### PUT `/films/public/:filmId`
Update a public film
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### DELETE `/films/public/:filmId`
Delete a public film
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message


## 📝 Reviews

### GET `/films/public/:filmId/reviews`
Get all reviews for a public film
**Authentication:** Not required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### POST `/films/public/:filmId/reviews`
Create a new review for a film
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### GET `/films/public/:filmId/reviews/:reviewerId`
Get a single review by reviewer ID
**Authentication:** Not required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message


### POST `/films/public/:filmId/reviews`
Assign multiple users to review a film

**Authentication:** Required (must be the owner of the film)

**Request Body:**
```json
[
  { "filmId": 12, "reviewerId": 4 },
  { "filmId": 12, "reviewerId": 5 }
]
```

**Behavior:**
- Assigns each listed `reviewerId` to the given `filmId`.
- Ensures users are not already assigned.
- Validates that the requesting user is the film owner and that the film is public.

**Success Response:**
- `200 OK`  
  Returns a list of created review records.

**Error Responses:**
- `403 Forbidden` – if requester is not the owner  
- `404 Not Found` – if the film is private or does not exist  
- `409 Conflict` – if any reviewer is already assigned to the film  
- `500 Internal Server Error` – database or processing error

### PUT `/films/public/:filmId/reviews/:reviewerId`
Update a review
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### DELETE `/films/public/:filmId/reviews/:reviewerId`
Delete a review
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### PUT `/users/:userId/selection`
Mark a film as selected by a user
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message


## 👤 Users

### GET `/users`
Get all users
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message

### GET `/users/:userId`
Get single user info
**Authentication:** Required

**Responses:**
- `200 OK` – on success
- `4xx` / `5xx` – error with appropriate message
