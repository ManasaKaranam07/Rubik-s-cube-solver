from flask import Flask, render_template, request, jsonify
from pathlib import Path
from dotenv import load_dotenv
from google import genai
import os

from rubik_solver import Cube, init_solver, solve

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "templates"),
    static_folder=str(BASE_DIR / "static")
)

solver_initialized = False

AI_INSTRUCTIONS = """
You are CubeMaster AI Tutor, a friendly and knowledgeable Rubik's Cube teacher.

Your job is to help beginners learn and solve Rubik's Cubes.

Guidelines:
1. Explain concepts in simple beginner-friendly language.
2. Explain cube notation such as R, L, U, D, F, B, R', U', and R2.
3. Break algorithms into individual steps.
4. Explain why each move is performed.
5. Help users understand solving methods, including the beginner layer-by-layer method.
6. Answer questions about cube rotations, corners, edges, and centres.
7. Help users identify and correct solving mistakes.
8. Give examples whenever useful.
9. Keep answers clear and structured.
10. Stay focused on Rubik's Cube learning.
11. Never invent an algorithm. If uncertain, say so.
"""


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/cube")
def cube():
    return render_template("cube.html")


@app.route("/learn")
def learn():
    return render_template("learn.html")


@app.route("/practice")
def practice():
    return render_template("practice.html")


@app.route("/mistakes")
def mistakes():
    return render_template("mistakes.html")


@app.route("/tutor")
def tutor():
    return render_template("tutor.html")


@app.route("/progress")
def progress():
    return render_template("progress.html")


@app.route("/api/tutor", methods=["POST"])
def ai_tutor():
    try:
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            return jsonify({
                "success": False,
                "error": "Gemini API key is missing. Check your .env file."
            }), 500

        data = request.get_json() or {}
        question = data.get("message", "").strip()
        history = data.get("history", [])

        if not question:
            return jsonify({
                "success": False,
                "error": "Please enter your question."
            }), 400

        client = genai.Client(api_key=api_key)

        conversation = []

        for item in history[-12:]:
            role = item.get("role")
            content = item.get("content", "").strip()

            if role in ["user", "model"] and content:
                conversation.append({
                    "role": role,
                    "parts": [{"text": content}]
                })

        conversation.append({
            "role": "user",
            "parts": [{"text": question}]
        })

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=conversation,
            config={
                "system_instruction": AI_INSTRUCTIONS,
                "temperature": 0.7
            }
        )

        answer = response.text

        if not answer:
            return jsonify({
                "success": False,
                "error": "Gemini returned an empty response."
            }), 500

        return jsonify({
            "success": True,
            "answer": answer
        })

    except Exception as error:
        return jsonify({
            "success": False,
            "error": str(error)
        }), 500


@app.route("/api/solve", methods=["POST"])
def solve_cube():
    global solver_initialized

    try:
        data = request.get_json() or {}
        cube_state = data.get("cube_state", "").upper().strip()

        if len(cube_state) != 54:
            return jsonify({
                "success": False,
                "error": "Cube must contain exactly 54 stickers."
            }), 400

        if not set(cube_state).issubset(set("URFDLB")):
            return jsonify({
                "success": False,
                "error": "Invalid cube colours."
            }), 400

        for face in "URFDLB":
            if cube_state.count(face) != 9:
                return jsonify({
                    "success": False,
                    "error": f"Face {face} must appear exactly 9 times."
                }), 400

        cube = Cube.from_string(cube_state)
        validation = cube.verify()

        if validation is not True:
            return jsonify({
                "success": False,
                "error": str(validation)
            }), 400

        if not solver_initialized:
            init_solver()
            solver_initialized = True

        solution = solve(cube)

        if not solution:
            return jsonify({
                "success": False,
                "error": "No solution found."
            }), 400

        moves = solution.split()

        return jsonify({
            "success": True,
            "solution": moves,
            "total_moves": len(moves)
        })

    except Exception as error:
        return jsonify({
            "success": False,
            "error": str(error)
        }), 400


if __name__ == "__main__":
    app.run(debug=True, port=5001)