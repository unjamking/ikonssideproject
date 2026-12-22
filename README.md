# Garage CRM

A small website for car repair garages. Staff log customers, their cars and repair jobs, then open a **3D model of the car** and click its parts to see or update what needs work.

- **Team:** 2 people, one on the front end and one on the back end
- **Time:** 2 weeks, 22 December 2026 to 4 January 2027
- **Status:** planning

> "Garage CRM" is a working name.

## What it does

1. Staff log in.
2. They add a customer and the customer's car.
3. They open a repair job for that car.
4. On the 3D car, they click a part and set its action, status, price and note.
5. The part changes color, and the job total updates.
6. The dashboard shows open jobs, overdue jobs and this month's income.

### Part colors

| Color | Status | Meaning |
|---|---|---|
| Grey | no record | Nothing to do |
| Red | `needs_work` | Needs repair or replacement |
| Yellow | `in_progress` | Being worked on |
| Green | `done` | Finished |

## Scope

**In version 1**
- Staff login
- Customers, with search
- Cars linked to customers
- Repair jobs, with a status dropdown and notes
- 3D car with clickable parts
- Dashboard

**Not in version 1**
- Exact 3D models of each customer's car. Everyone gets the same generic model, with the real make, model, year and plate shown beside it.
- Email or SMS, online payments, a mobile app, different permission levels, drag and drop

New ideas go on a "later" list until version 1 works.

## Tech stack

| Part | Tool |
|---|---|
| Front end | React, Three.js |
| Back end | Node.js, Express |
| Database | PostgreSQL |

This is the proposed stack. Confirm it together on day 1, before writing any code.

## Who does what

| Front end | Back end |
|---|---|
| All pages, forms and design | Database tables and test data |
| 3D car: clicking and coloring parts | All API requests |
| Customer, car and job pages | Login and password security |
| Calling the API from one file, `api.js` | Input checks and error messages |
| Phone layout | Dashboard: the numbers **and** the page |
| | Putting the site online |

The back end person also builds the dashboard page, because the 3D view gives the front end more work.

**Nobody waits for the other.** The front end uses fake data in exactly the format shown under [API](#api). When a real request is ready, only `api.js` changes.

## Folder structure

```text
garage-crm/
├── README.md
├── frontend/
│   ├── public/models/car.glb
│   └── src/
│       ├── api.js          all server calls go here
│       ├── fakeData.js     used until the back end is ready
│       ├── parts.js        the shared part names
│       ├── components/     includes the 3D car viewer
│       └── pages/
└── backend/
    ├── .env.example
    ├── db/
    │   ├── schema.sql      tables
    │   └── seed.sql        test data
    └── src/
        ├── parts.js        the same part names
        ├── routes/
        └── server.js
```

## Part names

These names connect the 3D model to the database. They must be **identical** in the 3D file, the front end and the back end.

| Area | Names |
|---|---|
| Body | `hood`, `trunk`, `bumper_front`, `bumper_rear` |
| Doors | `door_front_left`, `door_front_right`, `door_rear_left`, `door_rear_right` |
| Wheels | `wheel_front_left`, `wheel_front_right`, `wheel_rear_left`, `wheel_rear_right` |
| Other | `windshield`, `headlights`, `engine`, `battery` |

Left and right are from the **driver's seat, facing forward**.

## Database

| Table | Columns |
|---|---|
| `users` | id, name, email, password_hash |
| `customers` | id, name, phone, email, created_at |
| `cars` | id, customer_id, make, model, year, plate, color |
| `jobs` | id, car_id, problem, status, labor_price, due_date, created_at, collected_at |
| `job_parts` | id, job_id, part_key, action, status, price, note |
| `notes` | id, job_id, user_id, text, created_at |

**Allowed values**

| Field | Values |
|---|---|
| `jobs.status` | `received`, `in_repair`, `ready`, `collected` |
| `job_parts.action` | `repair`, `replace` |
| `job_parts.status` | `needs_work`, `in_progress`, `done` |

**Rules**
- A customer can have many cars, and a car can have many jobs.
- A part appears only once per job. A part with no record is grey.
- Job total = `labor_price` + the price of all its parts. The back end calculates it.
- `collected_at` is set by the back end when a job becomes `collected`.
- A job is overdue when `due_date` has passed and it is still `received` or `in_repair`.
- Monthly income = the totals of jobs collected this month.
- Prices are whole numbers in Albanian lek (ALL).

## API

All data is JSON. Every request except `POST /login` needs this header:

```text
Authorization: Bearer <token>
```

| Request | Does |
|---|---|
| `POST /login` | Logs in and returns a token |
| `GET /customers?search=` | Lists or searches customers |
| `POST /customers` | Adds a customer |
| `GET /customers/:id` | One customer and their cars |
| `POST /customers/:id/cars` | Adds a car |
| `GET /cars/:id` | One car and its jobs |
| `GET /jobs?status=` | Lists jobs, with an optional status filter |
| `POST /jobs` | Opens a job |
| `GET /jobs/:id` | One job with its car, customer, parts and notes |
| `PATCH /jobs/:id` | Changes status, labor price, due date or problem |
| `POST /jobs/:id/parts` | Adds a part to a job |
| `PATCH /job-parts/:id` | Changes a part's action, status, price or note |
| `DELETE /job-parts/:id` | Removes a part, so it turns grey again |
| `POST /jobs/:id/notes` | Adds a note |
| `GET /dashboard` | Dashboard numbers |

### Examples

**`POST /login`**

```json
{ "email": "staff@example.com", "password": "their-password" }
```

Returns:

```json
{ "token": "abc123", "user": { "id": 1, "name": "Staff Member" } }
```

**`POST /customers`**

```json
{ "name": "Test Customer", "phone": "0600000000", "email": "customer@example.com" }
```

**`POST /customers/:id/cars`**

```json
{ "make": "Volkswagen", "model": "Golf", "year": 2015, "plate": "AA000AA", "color": "black" }
```

**`POST /jobs`**

```json
{ "car_id": 3, "problem": "Front collision", "labor_price": 5000, "due_date": "2027-01-10" }
```

**`GET /jobs/:id`** returns everything the 3D page needs:

```json
{
  "id": 12,
  "problem": "Front collision",
  "status": "in_repair",
  "labor_price": 5000,
  "total": 23000,
  "due_date": "2027-01-10",
  "created_at": "2026-12-28T09:30:00Z",
  "collected_at": null,
  "car": {
    "id": 3,
    "make": "Volkswagen",
    "model": "Golf",
    "year": 2015,
    "plate": "AA000AA",
    "color": "black"
  },
  "customer": { "id": 7, "name": "Test Customer", "phone": "0600000000" },
  "parts": [
    {
      "id": 41,
      "part_key": "bumper_front",
      "action": "replace",
      "status": "needs_work",
      "price": 15000,
      "note": "Cracked on the left side"
    },
    {
      "id": 42,
      "part_key": "hood",
      "action": "repair",
      "status": "done",
      "price": 3000,
      "note": ""
    }
  ],
  "notes": [
    {
      "id": 5,
      "user_name": "Staff Member",
      "text": "Customer called",
      "created_at": "2026-12-28T11:00:00Z"
    }
  ]
}
```

**`POST /jobs/:id/parts`**

```json
{
  "part_key": "door_front_left",
  "action": "repair",
  "status": "needs_work",
  "price": 4000,
  "note": "Deep scratch"
}
```

**`PATCH /job-parts/:id`** sends only what changed:

```json
{ "status": "done" }
```

**`POST /jobs/:id/notes`**

```json
{ "text": "Customer called" }
```

**`GET /dashboard`**

```json
{ "open_jobs": 8, "overdue_jobs": 2, "income_this_month": 145000 }
```

`open_jobs` counts every job that is not `collected`.

**Errors** always look like this:

```json
{ "error": "Phone number is required" }
```

| Code | Meaning |
|---|---|
| 400 | Missing or wrong data |
| 401 | Not logged in |
| 404 | Not found |
| 409 | That part is already on this job |
| 500 | Server problem |

**To change the API:** tell the other person, update this file, then change the code.

## Schedule

| Days | Dates | Front end | Back end |
|---|---|---|---|
| 1 | 22 Dec | **Together:** agree on stack, tables, API and part names. Create the repo. | **Together** |
| 2-4 | 23-25 Dec | Find or build the 3D car. Layout, customer and car pages with fake data. | Database, test data, customers and cars API |
| **5** | **26 Dec** | **Connect customers and cars** | **Connect customers and cars** |
| 6-8 | 27-29 Dec | 3D view: click a part, color it, edit it. Job page. | Login, jobs, parts and notes API |
| **9** | **30 Dec** | **Connect login, jobs and the 3D view** | **Connect login, jobs and the 3D view** |
| 10-11 | 31 Dec-1 Jan | Phone layout, polish | Dashboard, input checks, put the site online |
| 12-14 | 2-4 Jan | Test, fix, prepare the demo | Test, fix, prepare the demo |

**If we fall behind, cut in this order:** notes, phone layout, dashboard page. Keep the 3D view, because it is what makes the project different.

## The 3D car

This is the biggest risk, so solve it first.

- The file must be a **GLB with separate parts**. If the whole car is one solid piece, its parts can't be clicked.
- Rename each part to match [Part names](#part-names). Blender can do this.
- Check that the license allows our use, and credit the author here if required.
- **Deadline: 23 December, evening.** If there is no suitable model by then, build a simple car from basic Three.js shapes.

**Model source and license:** _to be added_

## Working with Git

- `main` must always work. Nobody pushes to it directly.
- Make a branch for each task, for example `front/customer-page` or `back/jobs-api`.
- Merge through a pull request that the other person looks at first.
- Merge at least every two days.
- Stay in your own folder. Ask before editing the other person's.
- Never commit `.env`, passwords or real customer data.

## Setup

_To be added once the project is created: how to install it, set up the database and start both parts._

`backend/.env.example` should list these, without real values:

```text
DATABASE_URL=
JWT_SECRET=
PORT=
```

## Done means

- [ ] Staff can log in, and pages are blocked without login
- [ ] A customer, a car and a job can be added from the website
- [ ] Clicking a part on the 3D car opens its details
- [ ] Changing a part's status changes its color, and it stays after a refresh
- [ ] The job total is correct
- [ ] The dashboard numbers match the test data
- [ ] The site is online and works on a computer that isn't ours
