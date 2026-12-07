from flask import Flask, jsonify, render_template, request

import config
from validation import validate_program

app = Flask(__name__)

# Team submissions (stored in memory)
submissions = {}


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/team/<team>")
def team_page(team):
    athena_config = {
        "team": team,
        "maxBlocks": config.MAX_BLOCKS,
        "minSeconds": config.MIN_SECONDS,
        "maxSeconds": config.MAX_SECONDS,
    }
    return render_template("editor.html", team=team, athena_config=athena_config)


@app.route("/submit", methods=["POST"])
def submit():
    data = request.get_json(silent=True) or {}

    team = data.get("team")
    code = data.get("code")

    if not isinstance(team, str) or not isinstance(code, str):
        return jsonify({"error": "Invalid data"}), 400

    if not team.strip():
        return jsonify({"error": "Team name is required"}), 400

    if len(code) > config.MAX_CODE_LENGTH:
        return jsonify({"error": "Code is too long"}), 400

    error = validate_program(code)

    if error:
        return jsonify({"error": error}), 400

    submissions[team] = code

    return jsonify({"status": "ok"})


@app.route("/admin")
def admin():
    return render_template(r"admin.html", submissions=submissions)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
