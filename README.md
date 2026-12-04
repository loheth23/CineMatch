# 🎬 CineMatch

### Discover movies you'll love!

CineMatch is a content-based movie recommendation system built using Python and Machine Learning. It helps users discover movies similar to the ones they already enjoy.

Instead of browsing through hundreds of movies manually, users can select a movie and receive personalized recommendations based on its content.

---

## ✨ Features

- 🎥 **Movie Collection:** Explore a collection of 1,000 movies.
- 🔍 **Movie Search:** Search movies by title.
- 🤖 **Smart Recommendations:** Discover similar movies using a content-based recommendation algorithm.
- 🖼️ **Movie Posters:** Fetch high-quality movie posters using the TMDB API.
- ⭐ **Movie Ratings:** View movie ratings.
- 🌙 **Modern UI:** Enjoy a dark, cinematic interface.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend development |
| Flask | Web framework |
| Pandas | Data processing |
| Scikit-learn | Machine Learning |
| TF-IDF | Feature extraction |
| Cosine Similarity | Movie similarity calculation |
| HTML | Website structure |
| CSS | Website styling |
| JavaScript | Frontend functionality |
| SQLite / Pickle | Not used for storage; model data is saved using Pickle |
| TMDB API | Movie poster retrieval |

---

## 🧠 How It Works

CineMatch uses a **Content-Based Filtering** approach.

The recommendation system follows these steps:

1. Loads movie information from the dataset.
2. Combines movie genres, overview, director, and cast information.
3. Uses TF-IDF Vectorization to convert textual information into numerical vectors.
4. Calculates similarity between movies using Cosine Similarity.
5. Finds movies with the highest similarity scores.
6. Displays the recommended movies to the user.

### Recommendation Workflow

```text
Movie Dataset
      |
      v
Data Preprocessing
      |
      v
Feature Combination
      |
      v
TF-IDF Vectorization
      |
      v
Cosine Similarity
      |
      v
Similarity Matrix
      |
      v
Movie Recommendations
```

---

## 📂 Project Structure

```text
CineMatch/
│
├── app.py
├── recommend.py
├── movie_list.pkl
├── similarity.pkl
├── requirements.txt
├── .env
├── .gitignore
├── LICENSE
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── app.js
```

---

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/CineMatch.git
```

### 2. Navigate to the project folder

```bash
cd CineMatch
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the root directory:

```env
TMDB_ACCESS_TOKEN=your_tmdb_access_token
```

Get your API credentials from [The Movie Database (TMDB)](https://www.themoviedb.org/).

**Important:** Never upload your `.env` file or expose your API credentials publicly.

### 5. Run the application

```bash
python app.py
```

### 6. Open in your browser

```text
http://127.0.0.1:5000
```

---

## 🔗 API Endpoints

| Endpoint | Description |
|---|---|
| `/` | Homepage |
| `/api/movies` | Retrieve all movies |
| `/api/recommend/<movie_id>` | Get similar movie recommendations |
| `/api/poster/<movie_id>` | Retrieve a movie poster |

---

## 📊 Machine Learning Details

**Algorithm:** Content-Based Filtering

**Feature Extraction:** TF-IDF Vectorization

**Similarity Measurement:** Cosine Similarity

**Dataset Size:** 1,000 movies

The model uses movie genres, plot overviews, directors, and cast information to calculate similarity between movies.

---

## 👥 Team Members

This project is developed collaboratively by a team of three.

- Team Member 1: Your Name
- Team Member 2: Name
- Team Member 3: Name

---

## 📜 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [The Movie Database (TMDB)](https://www.themoviedb.org/) for movie poster information and images.
- Scikit-learn for machine learning tools.
- The open-source Python community.

---

**Made with ❤️ by the CineMatch Team.**
