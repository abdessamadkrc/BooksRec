from flask import Flask, request, jsonify
import pickle
import numpy as np
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
# Load the model and data
model = pickle.load(open('artifacts/model.pkl','rb'))
books_name = pickle.load(open('artifacts/books_name.pkl','rb'))
final_rating = pickle.load(open('artifacts/final_rating.pkl','rb'))
book_pivot = pickle.load(open('artifacts/book_pivot.pkl','rb'))

def fetch_book_details(suggestion):
    """Fetch book names, IDs, and poster URLs for recommendations"""
    book_details = []
    
    for book_id in suggestion:
        book_name = book_pivot.index[book_id]
        book_data = final_rating[final_rating['title'] == book_name].iloc[0]
        book_details.append({
            "title": book_name,
            "book_id": book_data['ISBN'],
            "Image_URL_L":book_data['img_url'],
            "Book_Author":book_data['author'],
        })
    return book_details

def recommend_books(book_name):
    """Get recommendations for a single book (excluding the input book itself)"""
    book_id = np.where(book_pivot.index == book_name)[0][0]
    distance, suggestion = model.kneighbors(book_pivot.iloc[book_id,:].values.reshape(1,-1), n_neighbors=6)
    return fetch_book_details(suggestion[0])[1:]  # exclude input book

@app.route('/recommend', methods=['POST'])
def get_recommendations():
    data = request.get_json()
    input_books = data.get('titles', [])

    if not input_books or not isinstance(input_books, list):
        return jsonify({"error": "Please provide a list of book names in 'books'"}), 400

    all_recommendations = []

    for book_name in input_books:
        if book_name not in books_name:
            continue  # Skip books not in the dataset
        recommendations = recommend_books(book_name)
        all_recommendations.extend(recommendations)

    # Remove duplicates by title (you can also use book_id for stricter uniqueness)
    seen_titles = set()
    unique_recommendations = []
    for rec in all_recommendations:
        if rec['title'] not in seen_titles and rec['title'] not in input_books:
            unique_recommendations.append(rec)
            seen_titles.add(rec['title'])

    return jsonify({
        "input_books": input_books,
        "recommendations": unique_recommendations,
        "count": len(unique_recommendations)
    })

if __name__ == '__main__':
    app.run(debug=True)
