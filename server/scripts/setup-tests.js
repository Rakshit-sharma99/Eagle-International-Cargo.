process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = '';
// The M5C adapter test runs a local stand-in for m5clogs.com on this port.
process.env.M5C_TRACK_URL = 'http://127.0.0.1:5999/track.aspx';
process.env.M5C_TIMEOUT_MS = '3000';
