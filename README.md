# Pakistan Citizen Portal — Backend API (Express + Supabase + Data Mining Engine)

Standalone REST API and Data Mining Engine for the **Pakistan Citizen Portal — Complaint Analysis & Resolution Prediction System**.

## Built-in Data Mining Engine (`engine/datamining.js`)
- **NLP Preprocessing**: English & Roman Urdu tokenization, stopword filtering, stemming, TF-IDF vectorization
- **Supervised Classification**: Multinomial Naive Bayes (Laplace smoothing) across 8 civic sectors
- **Sentiment & Urgency Scoring**: Lexicon + duration severity & escalation risk scoring
- **Resolution Prediction**: Hybrid ensemble blending Cosine-Similarity K-NN (`K=7`) + Multivariate Empirical Regression
- **Unsupervised Mining**: K-Means (`K=3`) provincial hotspot clustering & Apriori association rules (Support, Confidence, Lift)
- **Model Validation**: Live 80/20 stratified holdout Confusion Matrix, Accuracy, Macro Precision/Recall/F1, MAE & RMSE

## Local Development
```bash
npm install
cp .env.example .env
npm run dev
```

## Vercel Deployment
1. Import this repository in [Vercel](https://vercel.com/new).
2. Add Environment Variables:
   - `SUPABASE_URL` = `https://<your-project>.supabase.co`
   - `SUPABASE_KEY` = your Supabase publishable / service role key
   - `ADMIN_USERNAME` = `admin`
   - `ADMIN_PASSWORD` = `admin`
   - `CORS_ORIGIN` = `*`
3. Click **Deploy**.
