# 🔐 One-Time Password

A secure web application for sharing sensitive information that can only be viewed once.

<img width="1767" height="897" alt="image" src="https://github.com/user-attachments/assets/41c9dd1b-5d59-4544-8ca2-9eefbea3a290" />

<img width="1769" height="740" alt="image" src="https://github.com/user-attachments/assets/f2de77db-396a-428a-808f-a8e9c2a44328" />

<img width="1776" height="536" alt="image" src="https://github.com/user-attachments/assets/4c770e4b-2479-4dbf-9391-3fe5709d494e" />

## Features

- **🔒 Military-grade encryption**: Secrets are encrypted using AES-256-GCM
- **👁️ One-time access**: Each secret can only be viewed once, then it's automatically deleted
- **⏱️ Time-limited**: Set custom expiration times from 5 minutes to 24 hours
- **💾 Memory-only storage**: Secrets are stored in memory, not on disk
- **🎨 Clean UI**: Simple, intuitive interface for creating and viewing secrets
- **📱 Responsive design**: Works on desktop and mobile devices

## Use Cases

- Share passwords with team members
- Send API keys or tokens
- Share sensitive configuration data
- Deliver one-time authentication codes
- Send confidential messages that shouldn't persist

## Installation

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Setup

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## Usage

### Creating a Secret

1. Visit the homepage at `http://localhost:3000`
2. Enter your sensitive information in the text area
3. Choose an expiration time (default: 1 hour)
4. Click "Create Secret Link"
5. Copy the generated URL and share it with the intended recipient

### Viewing a Secret

1. Click on or visit the shared URL
2. The secret will be displayed once
3. After viewing, the secret is permanently deleted

## API Documentation

### Create a Secret

**Endpoint:** `POST /api/secrets`

**Request Body:**
```json
{
  "secret": "Your sensitive information here",
  "expiresInMinutes": 60
}
```

**Response:**
```json
{
  "id": "secret-id",
  "url": "http://localhost:3000/secret/secret-id",
  "expiresInMinutes": 60
}
```

### Retrieve a Secret

**Endpoint:** `GET /api/secrets/:id`

**Response (Success):**
```json
{
  "secret": "Your sensitive information here"
}
```

**Response (Not Found):**
```json
{
  "error": "Secret not found or already accessed"
}
```

### Check Secret Existence

**Endpoint:** `HEAD /api/secrets/:id`

Returns `200 OK` if secret exists, `404 Not Found` otherwise.

### Get Server Stats

**Endpoint:** `GET /api/stats`

**Response:**
```json
{
  "totalSecrets": 5,
  "activeSecrets": 3
}
```

## Security Features

1. **AES-256-GCM Encryption**: All secrets are encrypted with authenticated encryption
2. **Random IDs**: Each secret gets a cryptographically secure random identifier
3. **Unique Keys**: Every secret has its own encryption key
4. **One-time Access**: Secrets are deleted immediately after viewing
5. **Auto-expiration**: Secrets expire after the specified time
6. **No Persistence**: Secrets are stored in memory only, not written to disk
7. **No Logs**: Secret content is never logged

## Configuration

### Environment Variables

- `PORT`: Server port (default: 3000)

Example:
```bash
PORT=8080 npm start
```

## Project Structure

```
onetimepassword/
├── server.js          # Express server and API routes
├── storage.js         # Encrypted storage module
├── package.json       # Dependencies and scripts
├── public/
│   ├── index.html     # Create secret page
│   ├── view.html      # View secret page
│   ├── styles.css     # Application styles
│   ├── app.js         # Create secret logic
│   └── view.js        # View secret logic
└── README.md          # This file
```

## Technology Stack

- **Backend**: Node.js, Express
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Encryption**: Node.js Crypto (AES-256-GCM)
- **Storage**: In-memory Map

## Limitations

- Secrets are stored in memory and will be lost if the server restarts
- Not suitable for high-volume production use without modifications
- No authentication/authorization built-in
- Single-server architecture (no horizontal scaling)

## Production Considerations

For production deployment, consider:

1. **Reverse Proxy**: Use nginx or similar for HTTPS
2. **Rate Limiting**: Add rate limiting to prevent abuse
3. **Monitoring**: Add logging and monitoring
4. **Database**: Consider persistent storage for metadata
5. **Clustering**: Use Redis for multi-server deployments
6. **Security Headers**: Add security headers (helmet.js)

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

If you encounter any issues or have questions, please open an issue on the repository.
