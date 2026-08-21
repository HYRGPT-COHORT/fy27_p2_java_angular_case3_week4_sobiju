Issue Tracking System
1. Candidate Information
Name: [Sona Biju]
Email: [sobiju@deloitte.com]
Assessment Batch: [Deloitte Engineering Bootcamp Week 4]
2. Project Overview
This application is an Issue Tracking System that helps teams manage projects and track issues such as bugs, tasks, and user stories.
The application supports two user roles:

Project Owner: Creates projects, creates issues, assigns issues, edits issues, and manages project progress.
Assignee: Views assigned issues and updates their status.

Key Features

User login and signup
Role-based access for Project Owners and Assignees
Project creation and management
Issue creation, editing, viewing, and deletion
Issue assignment to team members
Kanban board for tracking issue status
Issue filtering and searching
Issue priority and type management
Assignee status updates
Form validation and error handling
Toast notifications for user feedback

3. Technology Stack

Frontend: Angular 18, TypeScript, HTML, CSS
Backend: Spring Boot Microservices
API Gateway: Spring Cloud Gateway
Service Discovery: Netflix Eureka
Database: MySQL
Communication: REST APIs
Build Tools: Maven and npm
Server: Apache Tomcat

4. Setup Instructions


Clone the repository.


Configure the MySQL database and update the backend database connection settings with the correct database URL, username, and password.


Start the Eureka Server.


Start the User Service, Project Service, and Issue Service.


Start the API Gateway on port 8084.


Navigate to the Angular frontend project folder.


Install the frontend dependencies.


Start the Angular development server.


Open the application in a browser using the Angular frontend URL.


The frontend uses a proxy configuration to forward API requests to the API Gateway.


5. Assumptions

The application uses separate User, Project, and Issue backend services.
Eureka is used for service discovery.
The API Gateway is the main entry point for frontend API requests.
MySQL is available and properly configured before starting the backend.
Authentication and role information are provided through the backend API.
User session information is stored in the browser during the active session.
The frontend and backend services are running locally during development.
Backend services provide the required REST API endpoints.

6. Known Limitations

Password reset functionality is not implemented.
Email notifications are not implemented.
The local development proxy configuration is intended for development use.
Production deployment may require additional environment configuration, reverse-proxy setup, or CORS configuration.
Session persistence is limited according to the browser session storage behavior.
Backend services and the database must be running for the application to function fully.
Advanced reporting and analytics features are not included.
