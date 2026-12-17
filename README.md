# 🧩 CubeMaster – Smart Rubik's Cube Solver & Learning Assistant

CubeMaster is an interactive web application designed to help beginners learn, practise and improve their Rubik's Cube solving skills.

It combines an interactive 3D cube, guided lessons, AI-powered assistance, practice challenges and personal progress tracking in one platform.

## ✨ Features

### 1. Interactive 3D Rubik's Cube
- Interactive 3D cube visualization.
- Rotate cube faces and view movements.
- Shuffle, undo and reset functionality.

### 2. Beginner Learning Academy
- Step-by-step Rubik's Cube tutorials.
- Visual diagrams for understanding solving techniques.
- Lesson completion tracking.

### 3. Move-by-Move Practice
- Learn individual cube movements.
- Understand how different moves affect the cube.
- Practise solving sequences.

### 4. Mistake Detection Assistant
- Camera-based cube scanning interface.
- Colour calibration for different cube colour arrangements.
- Assistance with identifying cube configurations.

### 5. AI Rubik's Cube Tutor
- Ask questions about Rubik's Cube solving.
- Receive AI-generated explanations.
- Get guidance on algorithms and solving techniques.
- Visual diagrams for selected topics.

### 6. Practice Challenges and Games
- Separate physical and virtual cube modes.
- Timer for tracking solving time.
- Daily solving challenges.
- Independent progress tracking for both modes.

### 7. Personal Progress Dashboard
- Track completed lessons.
- Monitor virtual cube moves practised.
- Track completed challenges.
- View best solving times.
- Unlock achievements.
- Monitor overall learning progress.

## 🛠️ Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, Flask
- **3D Visualization:** Three.js
- **AI Integration:** Google Gemini API
- **Data Storage:** Browser Local Storage

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_LINK
```

### 2. Open the project folder

```bash
cd "Rubik's cube solver"
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure the Gemini API key

Create a `.env` file in the project root directory:

```env
GEMINI_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with your own Gemini API key.

### 5. Run the application

```bash
python backend/server.py
```

### 6. Open in your browser

```text
http://127.0.0.1:5001
```

## 📂 Project Structure

```text
Rubik's cube solver/
│
├── backend/
│   └── server.py
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── cube3d.js
│
├── templates/
│   ├── index.html
│   ├── cube.html
│   ├── learn.html
│   ├── practice.html
│   ├── mistakes.html
│   ├── tutor.html
│   └── progress.html
│
├── .env
├── cube.py
├── main.py
├── scramble.py
├── solver.py
├── app.py
├── requirements.txt
└── README.md
```

## 🎯 Project Objective

The objective of CubeMaster is to make Rubik's Cube learning more interactive and accessible by combining traditional learning methods with 3D visualization, AI assistance and personalized practice.

## 👩‍💻 Developed As

A personal software development project.