
import os
import requests

from flask import Flask, jsonify, render_template
from dotenv import load_dotenv

from recommend import MovieRecommender

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Initialize recommendation model
model = MovieRecommender()

# TMDB configuration
TMDB_ACCESS_TOKEN = os.getenv("TMDB_ACCESS_TOKEN")

TMDB_SEARCH_URL = "https://api.themoviedb.org/3/search/movie"
TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500"

# Cache poster results to avoid repeated API requests
poster_cache = {}


def get_tmdb_poster(movie):
    """
    Search TMDB for a movie poster.
    Return a high-resolution poster URL.
    """

    movie_id = int(movie["id"])

    if movie_id in poster_cache:
        return poster_cache[movie_id]

    original_poster = movie.get("poster_url", "")

    if not TMDB_ACCESS_TOKEN:
        print("TMDB_ACCESS_TOKEN is missing from .env")
        return original_poster

    title = str(movie.get("title", "")).strip()
    year = movie.get("year")

    headers = {
        "Authorization": f"Bearer {TMDB_ACCESS_TOKEN}",
        "accept": "application/json"
    }

    params = {
        "query": title,
        "include_adult": "false"
    }

    try:
        # Search using title and release year
        if year and str(year) != "0":
            params["year"] = int(year)

        response = requests.get(
            TMDB_SEARCH_URL,
            headers=headers,
            params=params,
            timeout=10
        )

        response.raise_for_status()

        results = response.json().get("results", [])

        # Retry without year if no matching result
        if not results and "year" in params:
            params.pop("year")

            response = requests.get(
                TMDB_SEARCH_URL,
                headers=headers,
                params=params,
                timeout=10
            )

            response.raise_for_status()
            results = response.json().get("results", [])

        if results:
            poster_path = results[0].get("poster_path")

            if poster_path:
                poster_url = TMDB_IMAGE_URL + poster_path
                poster_cache[movie_id] = poster_url
                return poster_url

    except requests.RequestException as error:
        print(f"TMDB error for {title}: {error}")

    # Use original poster if TMDB cannot find one
    poster_cache[movie_id] = original_poster
    return original_poster


# Homepage
@app.route("/")
def home():
    return render_template("index.html")


# API to get all movies
@app.route("/api/movies")
def get_movies():
    movies = model.get_all_movies()
    return jsonify(movies)


# API to get a high-resolution poster
@app.route("/api/poster/<int:movie_id>")
def get_poster(movie_id):

    try:
        movie = model.get_movie_by_id(movie_id)

        if movie is None:
            return jsonify({"error": "Movie not found"}), 404

        poster_url = get_tmdb_poster(movie)

        return jsonify({
            "poster_url": poster_url
        })

    except Exception as error:
        print("Poster error:", error)

        return jsonify({
            "error": "Unable to fetch poster"
        }), 500


# API to recommend movies
@app.route("/api/recommend/<int:movie_id>")
def recommend(movie_id):

    try:
        recommendations = model.recommend(movie_id)

        return jsonify(recommendations)

    except ValueError as error:
        return jsonify({"error": str(error)}), 404


if __name__ == "__main__":
    app.run(debug=True)
