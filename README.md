# Study-Buddy-2

A local study assistant for asking questions about course PDFs. The Streamlit
interface uploads notes to a FastAPI service, which indexes page-aware text
chunks in FAISS. Gemini generates answers from retrieved course material, and
the agent can look up a related learning video with Google Custom Search.

## Components

- `app.py` — Streamlit interface for PDF uploads and chat.
- `main.py` — FastAPI service on port `8000`, with `/upload/` and `/chat/`
  endpoints.
- `rag_core.py` — extracts PDF text by page, chunks it, and stores embeddings
  under `faiss_index/`.
- `agent.py` — retrieves course context and uses Gemini 1.5 Pro to answer.
- `evaluate.py` — runs a small RAG evaluation using Ragas and a fixed example
  dataset; it makes model and embedding requests.

## Requirements

- Python and pip.
- A Google API key for Gemini and Gemini embeddings.
- Google Custom Search API credentials if you want the agent's video-search
  tool to return results.

The repository does not currently include a dependency lockfile or
`requirements.txt`. From the repository root, create and activate a virtual
environment, then install the runtime packages used by the app:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install fastapi uvicorn python-multipart streamlit requests pypdf python-dotenv google-generativeai langchain langchain-community langchain-google-genai faiss-cpu
```

`evaluate.py` additionally imports `ragas` and `datasets`; install those only
when running the evaluation script:

```powershell
python -m pip install ragas datasets
```

## Configure API keys

Create a `.env` file in the repository root:

```env
GOOGLE_API_KEY=your_google_api_key
GOOGLE_CUSTOM_SEARCH_API_KEY=your_custom_search_api_key
GOOGLE_SEARCH_ENGINE_ID=your_search_engine_id
```

`GOOGLE_API_KEY` is used by Gemini and the embedding model. The two Custom
Search values are only needed for video search. Keep `.env` out of version
control and do not place API keys in the Streamlit frontend.

## Run locally

Start the API from the repository root in one terminal:

```powershell
python main.py
```

In a second terminal, start the Streamlit interface:

```powershell
streamlit run app.py
```

Open the local URL printed by Streamlit, upload one or more PDFs, select
**Process Documents**, and then ask a question in the chat. The API must be
running at `http://127.0.0.1:8000`, which is the address used by the frontend.
The vector index is stored locally in `faiss_index/`.
