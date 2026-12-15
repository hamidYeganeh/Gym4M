# Gym4Me application

Run the backend on port 5038 and `npm run dev -w application` from the repository root. Open http://localhost:5031/discovery. Set AUTH_BACKEND_ORIGIN before starting or building to change the API origin. Next proxies discovery, account authentication and payments on the same origin.

The club list accepts search, city, sport and page. Saved clubs are stored in this browser. Club details accept slot or slots=1. Display times use Asia/Tehran. Booking requires an account OTP session. Paid holds continue through the backend checkout service.

Photos in public are bundled fallback illustrations from Unsplash. Each filename corresponds to https://images.unsplash.com/photo- followed by the filename without .jpg. Uploaded club images take priority.
