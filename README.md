🌱 EcoShare – Smart Ride Sharing Platform

📌 About the Project
EcoShare is a web-based ride-sharing platform designed to help students and staff share rides conveniently and efficiently.
The main goal of EcoShare is to connect people travelling in the same direction, reduce individual travel costs, save time,and promote eco-friendly transportation.
Users can offer available rides, search for rides, book seats, and communicate with ride providers through the platform.

🎯 Objectives

- Reduce transportation costs through ride sharing.
- Connect students and staff travelling to similar destinations.
- Make ride booking simple and convenient.
- Encourage resource sharing and reduce traffic.
- Promote environmentally friendly transportation.

✨ Key Features

- User Registration and Login: Users can create accounts and securely access the platform.
- User Roles: Supports different user roles, including Students and Staff.
- Offer a Ride: Users can publish their available rides with journey details.
- Find a Ride: Users can search and explore available rides.
- Book a Ride: Users can book available seats.
- Ride Management: Users can view and manage their rides.
- Messaging System: Passengers can communicate with ride providers after booking.
- Ride Cancellation: Users can cancel bookings according to the cancellation time limit.
- Email Integration: Gmail integration for email-related notifications.

🛠️ Technologies Used

Technology| Purpose
HTML, CSS, JavaScript--Frontend development
Node.js--Backend runtime
Express.js--Backend framework
MongoDB--Database
MongoDB Compass--Database management
Gmail--Email integration
Visual Studio Code--Development environment
Git & GitHub--Version control

⚙️ Installation and Setup

Follow these steps to run the project on your local system.
1. Clone the Repository
git clone YOUR_GITHUB_REPOSITORY_URL
2. Open the Project
Open the downloaded project folder in Visual Studio Code.
3. Install Backend Dependencies
cd backend
npm install
4. Configure Environment Variables
Create a ".env" file inside the backend folder.
Add the following variables:
PORT=5000
MONGO_URI=your_mongodb_connection_string
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
Replace the example values with your actual configuration.
5. Start the Backend Server
npm start
If your project uses a different start script, use the command specified in your "package.json".
6. Run the Frontend
Open the frontend folder and run it using your project's configured development environment.

🗄️ Database
EcoShare uses MongoDB to store and manage application data.
MongoDB is used to maintain information such as:
- User details
- Ride information
- Booking details
- Messages
- Other application-related records
-MongoDB Compass can be used to view and manage the database.

🔐 Environment Variables
For security reasons, never upload your ".env" file, passwords, Gmail App Passwords, or database credentials to GitHub.
Add the following to your ".gitignore" file:
node_modules/
.env

🚀 Future Enhancements
- Real-time messaging between passengers and ride providers.
- Online payment integration.
- Live location tracking.
- Ride ratings and reviews.
- Improved search and filtering options.
- Mobile application support.

🌍 Project Vision
Our vision is to make everyday transportation more affordable, accessible, and sustainable by encouraging people to share their journeys.
Share your ride, reduce your cost, and make every journey meaningful!

👩‍💻 Development
EcoShare is developed as a full-stack web application using modern web technologies, with a focus on usability, convenience, and efficient ride management.

📄 License
This project is developed for educational and academic purposes.
