from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from groq import Groq
import os

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

app = Flask(__name__)

# Stable model fallback system
MODELS = [
    "llama-3.1-8b-instant",
    "llama-3.1-70b-versatile",
    "mixtral-8x7b-32768"
]

def get_response(user_text):
    for model in MODELS:
        try:
            response = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": "You are a helpful AI assistant."},
                    {"role": "user", "content": user_text}
                ]
            )
            return response.choices[0].message.content

        except Exception as e:
            print(f"{model} failed: {e}")
            continue

    return "All models are currently unavailable. Please try again later."


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user = data["message"]

    try:

        text = user.lower()

        # =========================
        # 🖼 IMAGE MODE
        # =========================
        if "image" in text:

            prompt = text
            prompt = prompt.replace("generate image of", "")
            prompt = prompt.replace("image of", "")
            prompt = prompt.replace("image", "")
            prompt = prompt.strip()

            image_url = "https://image.pollinations.ai/prompt/" + prompt.replace(" ", "%20")

            return jsonify({
                "reply": f"Here is your image for: {prompt}",
                "image": image_url
            })

        # =========================
        # 💬 CHAT MODE
        # =========================
        reply = get_response(user)

        return jsonify({
            "reply": reply,
            "image": None
        })

    except Exception as e:
        return jsonify({
            "reply": f"Error: {str(e)}",
            "image": None
        })


if __name__ == "__main__":
    app.run(debug=True)