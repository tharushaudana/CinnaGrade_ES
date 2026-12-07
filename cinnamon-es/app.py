"""CinnaGrade ES web server (user interface layer).

Run:  python app.py      then open http://localhost:8080
"""
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

from es.advisor import consult, knowledge_base
from es.cases import CASES

WEB = Path(__file__).parent / "web"
app = Flask(__name__, static_folder=None)


@app.get("/")
def index():
    return send_from_directory(WEB, "index.html")


@app.get("/<path:path>")
def static_files(path):
    return send_from_directory(WEB, path)


@app.post("/api/step")
def step():
    body = request.get_json(silent=True) or {}
    answers = body.get("answers")
    if not isinstance(answers, dict):
        return jsonify(status="error", message="Expected a JSON body {\"answers\": {...}}"), 400
    try:
        return jsonify(consult(answers))
    except Exception as exc:  # report the problem to the UI instead of a bare 500
        app.logger.exception("consultation failed")
        return jsonify(status="error", message=f"Inference error: {exc}"), 500


@app.get("/api/kb")
def kb():
    return jsonify(knowledge_base())


@app.get("/api/cases")
def cases():
    return jsonify(CASES)


if __name__ == "__main__":
    print("CinnaGrade ES running at http://localhost:8080")
    app.run(host="127.0.0.1", port=8080, debug=False)
