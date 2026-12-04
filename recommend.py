
import pickle
import pandas as pd


class MovieRecommender:

    def __init__(self):

        # Load movie information
        with open("movie_list.pkl", "rb") as file:
            self.movies = pickle.load(file)

        # Load similarity matrix
        with open("similarity.pkl", "rb") as file:
            self.similarity = pickle.load(file)

        # Check whether both files match
        if len(self.movies) != len(self.similarity):
            raise ValueError("Model files do not match!")

        print("Movie recommendation model loaded!")

    def get_all_movies(self):

        return self.movies.to_dict(orient="records")

    def get_movie_by_id(self, movie_id):

        matching_movies = self.movies[
            self.movies["id"] == movie_id
        ]

        if matching_movies.empty:
            return None

        return matching_movies.iloc[0].to_dict()

    def recommend(self, movie_id, limit=6):

        # Find the selected movie
        movie_index = self.movies.index[
            self.movies["id"] == movie_id
        ].tolist()

        if not movie_index:
            raise ValueError("Movie not found!")

        movie_index = movie_index[0]

        # Get similarity scores
        scores = list(
            enumerate(self.similarity[movie_index])
        )

        # Sort from highest similarity to lowest
        scores = sorted(
            scores,
            key=lambda x: x[1],
            reverse=True
        )

        # Remove selected movie itself
        scores = scores[1:limit + 1]

        recommendations = []

        for index, score in scores:

            movie = self.movies.iloc[index]

            year = pd.to_numeric(
                movie["year"], errors="coerce"
            )

            rating = pd.to_numeric(
                movie["rating"], errors="coerce"
            )

            recommendations.append({

                "id": int(movie["id"]),
                "title": str(movie["title"]),
                "year": int(year) if pd.notna(year) else 0,
                "genres": str(movie["genres"]),
                "overview": str(movie["overview"]),
                "poster_url": str(movie["poster_url"]),
                "rating": float(rating) if pd.notna(rating) else 0,
                "similarity": round(float(score) * 100, 2)

            })

        return recommendations
