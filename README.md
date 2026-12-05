# Evacuees Registration Center

A front-end demonstration for evacuee registration, administrator record management, shelter management, occupancy monitoring, and household shelter assignments.

## Project structure

```text
evacuees-registration-center/
├── index.html          # Page structure
├── assets/
│   └── logo.webp       # HELP project logo
├── css/
│   └── style.css       # Layout, colors, and responsive styles
├── js/
│   └── script.js       # Registration, admin, shelter, and assignment logic
└── README.md           # Project notes and setup
```

## Run locally

1. Open this folder in Visual Studio Code.
2. Start `index.html` with the Live Server extension, or open it in a browser.
3. Register a test household.
4. Open Admin Login and use the demo credentials below.
5. Add a shelter under Shelter Management, then assign a household from Evacuee Records.

## Demo administrator

- Username: `admin`
- Password: `admin123`

These credentials are hard-coded for demonstration only. Do not deploy this login design to a real emergency service.

## Data storage and limitations

The prototype stores records in the browser's `localStorage` and the temporary demo login in `sessionStorage`. Data is not shared between devices or browsers. Clearing browser storage can remove records. Before real-world use, connect the interface to a secure backend and shared database, add server-side authentication and authorization, validate data on the server, and implement backups and privacy controls.

## Main modules

- Public evacuee registration
- Admin login and dashboard
- Search, edit, and delete registrations
- Shelter creation and editing
- Shelter occupancy and remaining-capacity calculation
- Household assignment and transfer between shelters
- Assignment list showing each household's designated shelter
- Capacity checks to prevent over-assignment
