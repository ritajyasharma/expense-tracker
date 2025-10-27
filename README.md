# Daily Expense Tracker (Project Submission)

**Course:** DLBCSPJWD01
**Student:** Ritajya Sharma
**Matriculation Number:** 42311414

## 1. Project Overview

This is a full-stack web application built to fulfill the course requirements. It allows users to track their daily expenses by category, view a visual breakdown of their spending in a real-time chart, and manage (Create, Read, Update, Delete) their expense entries.

## 2. Technology Choices (Tech Stack)

As defined in the Phase 1 conception, this project uses the following technologies:

* **Front-End:** Vanilla JavaScript (ES6+), HTML5, and CSS3.
    * **Dynamic Features:** The front-end makes asynchronous `fetch` API calls (AJAX) to the backend to perform all CRUD operations without a page reload.
    * **Data Visualization:** Uses `Chart.js` to render a dynamic pie chart of expenses by category.
    * **Responsiveness:** The CSS ensures the layout is fully responsive and works on both desktop and mobile views.

* **Back-End:** Node.js & Express.js
    * A RESTful API is built with Express to handle all data requests from the front-end. It provides endpoints for GET, POST, PUT, and DELETE operations.

* **Database:** MongoDB (via MongoDB Atlas)
    * A cloud-hosted NoSQL database is used to persist all user expense data.
    * The `mongoose` library is used in the Node.js application to model and interact with the database.

## 3. How to Install and Run This Project

To run this project locally, you will need to have [Node.js](https://nodejs.org/) (which includes `npm`) installed on your computer.

### Step 1: Clone or Download the Repository

Download the code from this GitHub repository and unzip it into a folder on your computer.

### Step 2: Configure Environment Variables

1.  In the main project folder (e.g., `expense-tracker`), find the `.env` file.
2.  This file contains the secret connection string needed to connect to the MongoDB database.
    ```
    MONGODB_URI="mongodb+srv://<username>:<password>@<cluster-address>..."
    ```
3.  **Note for Tutor:** The credentials for the database are provided on the title slide of the project submission PowerPoint as requested.

### Step 3: Install Dependencies

Open your terminal or Command Prompt, navigate into the project folder, and run the following command to install all the necessary libraries (like Express, Mongoose, etc.):

```bash
npm install
Step 4: Run the Application
After the installation is complete, run this command to start the server:

Bash

npm start
You will see the following output in your terminal, confirming the server is running and connected to the database:

Server running on http://localhost:3000
Connected to MongoDB Atlas
Step 5: View the Application
Open your web browser (like Chrome or Firefox) and go to the following address:

http://localhost:3000

### --- END `README.md` CONTENT ---