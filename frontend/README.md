# Restaurant Management System

A full-stack web-based Restaurant Management System developed using **Django REST Framework, React, Redux Toolkit, RTK Query, and PostgreSQL**. The application is designed to simplify restaurant operations, including menu management, table management, customer orders, billing, and administrative tasks.

> **Project Status:** In Development

## Overview

The Restaurant Management System provides a centralized platform for managing restaurant operations. It follows a client-server architecture, with Django REST Framework handling backend APIs and React providing the frontend user interface.

The system includes role-based access control to support different types of users and their responsibilities.

## Key Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Access and refresh token management.
- Role-based permissions.

### Food Category Management
- Create, view, update, and delete food categories.
- Organize menu items by category.

### Menu Management
- Add, view, update, and delete menu items.
- Manage food descriptions, prices, and images.
- Browse available menu items.

### Restaurant Table Management
- Create and manage restaurant tables.
- Track table capacity and availability.
- Update table status.

### Shopping Cart
- Add menu items to the cart.
- Update item quantities.
- Remove items from the cart.
- Calculate prices on the backend.

### Order Management
- Place customer orders.
- Manage order items and quantities.
- Track order status.
- Handle order status transitions.

### Billing and Payments
- Generate bills for customer orders.
- Calculate order totals.
- Manage payment records.

### Admin Dashboard
- Manage restaurant operations.
- Monitor orders and business activities.
- Access administrative information.

## Technology Stack

| Category | Technologies |
|---|---|
| Backend | Python, Django |
| API | Django REST Framework |
| Frontend | React, JavaScript |
| State Management | Redux Toolkit |
| API Integration | RTK Query |
| Routing | React Router |
| Styling | Tailwind CSS |
| Database | PostgreSQL |
| Authentication | JWT |
| Version Control | Git and GitHub |

## Project Structure

```text
restaurant-management-system/
│
├── backend/
│   ├── apps/
│   │   ├── accounts/
│   │   ├── categories/
│   │   ├── menu/
│   │   ├── tables/
│   │   ├── cart/
│   │   ├── orders/
│   │   └── billing/
│   │
│   ├── config/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── services/
│   │   └── assets/
│   │
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

*Note: The structure above represents the main application areas. Update it if your actual folder structure differs.*

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure the following tools are installed:

- Python 3.12+
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/restaurant-management-system.git
```

Navigate to the project directory:

```bash
cd restaurant-management-system
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows (Git Bash):**

```bash
source venv/Scripts/activate
```

**Windows (Command Prompt):**

```bash
venv\Scripts\activate
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

### 3. Database Configuration

Create a PostgreSQL database for the project.

Configure your database credentials and other required environment variables using the provided `.env.example` file.

Create your local `.env` file:

```bash
cp .env.example .env
```

Update the environment variables according to your local PostgreSQL configuration.

### 4. Run Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

### 5. Start the Backend Server

```bash
python manage.py runserver
```

The Django development server will run at:

```text
http://127.0.0.1:8000/
```

### 6. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

The frontend will be available at the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## Running Tests

To run the backend test suite:

```bash
cd backend
python manage.py test
```

To build the frontend for production:

```bash
cd frontend
npm run build
```

## Authentication

The application uses JSON Web Token (JWT) authentication to manage user sessions and protect API endpoints.

Role-based permissions restrict access to specific resources and operations according to user responsibilities.

## Future Improvements

Potential improvements include:

- Advanced sales and revenue analytics.
- Enhanced reporting and dashboard visualizations.
- Online payment gateway integration.
- Order notifications and real-time status updates.
- Improved mobile responsiveness.
- Deployment and production configuration.

## Learning Objectives

This project demonstrates practical implementation of:

- Object-Oriented Programming with Python.
- Django backend development.
- REST API development using Django REST Framework.
- React component-based frontend development.
- State management with Redux Toolkit.
- API integration using RTK Query.
- Relational database management with PostgreSQL.
- Authentication and role-based authorization.
- Full-stack application development.

## Author

**Maliha Mohit**

- GitHub: [github.com/malihamohit1100](https://github.com/malihamohit1100)

---

*Developed as a full-stack web development project.*