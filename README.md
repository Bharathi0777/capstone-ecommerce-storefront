# ShopKart - E-Commerce Storefront

A production-ready e-commerce web application built as a Full Stack Web Development Capstone Project. The application combines responsive design, API integration, authentication simulation, cart management, and persistent state using modern vanilla JavaScript.

## Live Demo

https://bharathi0777.github.io/capstone-ecommerce-storefront/

## GitHub Repository

https://github.com/Bharathi0777/capstone-ecommerce-storefront

## Features

- Authentication simulation with login and logout
- Interactive product catalog using FakeStore API
- Search products by title
- Filter products by category
- Sort by price and rating
- Add to cart functionality
- Cart CRUD operations: add, update quantity, and remove items
- Checkout and order placement
- Order history
- Persistent state using localStorage for user, cart, and orders
- Skeleton loading UI
- Error handling UI for failed API requests
- Toast notifications
- Fully responsive mobile-first layout

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- FakeStore API
- localStorage
- GitHub Pages for deployment

## Architecture

```mermaid
flowchart TD
    A[User] --> B[index.html - UI Structure]
    B --> C[style.css - Responsive Design]
    B --> D[app.js - Application Logic]
    D --> E[FakeStore API]
    D --> F[localStorage]
    F --> G[User Session]
    F --> H[Cart State]
    F --> I[Order History]
    E --> J[Products and Categories]
    J --> D
